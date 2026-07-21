import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Bug, Check, CheckCircle2, Mic, Minus, Plus, RotateCcw, Search, ShoppingBasket, Trash2, X } from "lucide-react";
import { createCustomerProfile, fetchCustomerProfile } from "../api/customers.js";
import { customerDetailsErrorMessage, customerIdErrorMessage, interpretCustomerDetailsTranscript, interpretCustomerIdTranscript, interpretTranscript } from "../api/interpretation.js";
import { CustomerCard, ProductCard, ProductResults } from "../components/SalesUI.jsx";
import { StatusMessage, VoiceToggle } from "../components/VoiceControls.jsx";
import { useVoiceCapture } from "../hooks/useVoiceCapture.js";
import { cleanCustomerField, customerDetailFieldLabels, customerDisplayName, customerFormComplete, emptyCustomerDetails, missingRequiredCustomerDetails, normalizeCustomerProfile, sanitizePhoneNumber } from "../lib/customer.js";
import { formatPrice } from "../lib/formatters.js";
import { exactProductFromCommand, findProducts, productByCode, productCatalogForInterpretation } from "../lib/productSearch.js";
function SelfServiceProgress({ step }) {
  const stages = [
    ["customer", "Müşteri"],
    ["product", "Ürün"],
    ["basket", "Sepet"],
    ["confirm", "Onay"]
  ];
  const stageForStep = {
    identity: "customer",
    registration_voice: "customer",
    registration_review: "customer",
    product: "product",
    product_results: "product",
    product_confirm: "product",
    basket: "basket",
    checkout: "confirm",
    complete: "confirm"
  };
  const activeIndex = stages.findIndex(([key]) => key === stageForStep[step]);

  return (
    <ol className="self-service-progress" aria-label="Alışveriş ilerlemesi">
      {stages.map(([key, label], index) => (
        <li className={index < activeIndex ? "done" : index === activeIndex ? "active" : ""} key={key}>
          <span aria-hidden="true">{index < activeIndex ? <Check size={14} /> : index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

function SelfServiceScreen() {
  const [step, setStep] = useState("welcome");
  const [draft, setDraft] = useState(emptyCustomerDetails);
  const [customer, setCustomer] = useState(null);
  const [message, setMessage] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [matches, setMatches] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [basket, setBasket] = useState([]);
  const [orderNumber, setOrderNumber] = useState("");
  const [debugOpen, setDebugOpen] = useState(false);
  const [apiHealth, setApiHealth] = useState({ loading: true });
  const voice = useVoiceCapture(handleVoiceTranscript, (error) => setMessage(error));

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health")
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!cancelled) setApiHealth({ loading: false, status: response.status, ...payload });
      })
      .catch((error) => {
        if (!cancelled) setApiHealth({ loading: false, error: error.message || "Health check failed" });
      });
    return () => { cancelled = true; };
  }, []);

  const basketCount = basket.reduce((total, item) => total + item.quantity, 0);
  const basketTotal = basket.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const missingRegistrationFields = missingRequiredCustomerDetails(draft);

  function clearVoiceContext() {
    voice.clearRawTranscript();
  }

  function updateDraft(field, value) {
    setDraft((current) => ({
      ...current,
      [field]: field === "phone" ? sanitizePhoneNumber(value) : cleanCustomerField(value)
    }));
  }

  async function lookupCustomer(idOverride) {
    const idNumber = String(idOverride || draft.idNumber).replace(/\D/g, "").slice(0, 11);
    if (idNumber.length !== 11) {
      setMessage("11 haneli T.C. kimlik numarası gerekli.");
      return;
    }

    setDraft((current) => ({ ...current, idNumber }));
    setMessage("Müşteri kaydı kontrol ediliyor.");
    try {
      const found = await fetchCustomerProfile(idNumber);
      if (found) {
        setCustomer(found);
        setDraft(found);
        clearVoiceContext();
        setMessage(`Hoş geldiniz, ${customerDisplayName(found)}.`);
        setStep("product");
        return;
      }

      setCustomer(null);
      setDraft({ ...emptyCustomerDetails(), idNumber });
      clearVoiceContext();
      setMessage("");
      setStep("registration_voice");
    } catch (error) {
      setMessage(error.message || "Müşteri kaydı kontrol edilemedi.");
    }
  }

  async function applyRegistrationSpeech(text, pipelineId) {
    const result = await interpretCustomerDetailsTranscript(text, pipelineId);
    const extracted = Object.fromEntries(
      Object.entries(result.details || {})
        .map(([field, value]) => [
          field,
          field === "phone" ? sanitizePhoneNumber(value) : cleanCustomerField(value)
        ])
        .filter(([, value]) => Boolean(value))
    );
    if (!result.success || !Object.keys(extracted).length) {
      setMessage(`${customerDetailsErrorMessage(result.error)} Tekrar söyleyin.`);
      return;
    }

    const nextDraft = { ...draft, ...extracted, idNumber: draft.idNumber };
    setDraft(nextDraft);
    setStep("registration_review");
    const missing = missingRequiredCustomerDetails(nextDraft);
    setMessage(
      missing.length
        ? `Eksik alanlar: ${missing.map((field) => customerDetailFieldLabels[field]).join(", ")}.`
        : "Bilgiler hazır. Kontrol edip devam edin."
    );
  }

  async function searchProducts(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;
    setProductQuery(text);
    setMessage("Ürün aranıyor.");

    const interpreted = await interpretTranscript(text, "product", {
      products: productCatalogForInterpretation()
    });
    const selection = Number(interpreted.selectionNumber) || 0;
    if (selection && matches[selection - 1]) {
      chooseProduct(matches[selection - 1].product);
      return;
    }

    const query = String(interpreted.productQuery || text).trim();
    const interpretedProduct = productByCode(interpreted.matchedProductCode);
    const confidence = Number(interpreted.matchConfidence);
    if (interpretedProduct && Number.isFinite(confidence) && confidence >= 0.55) {
      chooseProduct(interpretedProduct);
      return;
    }

    const exactProduct = exactProductFromCommand(query);
    if (exactProduct) {
      chooseProduct(exactProduct);
      return;
    }

    const found = findProducts(query);
    setMatches(found);
    setSelectedProduct(null);
    if (!found.length) {
      setMessage("Katalogda eşleşme bulunamadı.");
      setStep("product");
      return;
    }
    setMessage("Eşleşen ürünü seçin.");
    setStep("product_results");
  }

  async function handleVoiceTranscript(text, pipelineId) {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (step === "identity") {
      const result = await interpretCustomerIdTranscript(trimmed, pipelineId);
      const extractedId = String(result.idNumber || "").replace(/\D/g, "");
      setDraft((current) => ({ ...current, idNumber: extractedId }));
      if (!result.success || !/^\d{11}$/.test(extractedId)) {
        setMessage(customerIdErrorMessage(result.error));
        return;
      }
      await lookupCustomer(extractedId);
      return;
    }

    if (["registration_voice", "registration_review"].includes(step)) {
      await applyRegistrationSpeech(trimmed, pipelineId);
      return;
    }

    if (["product", "product_results"].includes(step)) {
      await searchProducts(trimmed);
    }
  }

  async function submitRegistration(event) {
    event.preventDefault();
    const profile = normalizeCustomerProfile(draft);
    if (!customerFormComplete(profile)) {
      setMessage("Zorunlu alanları tamamlayın.");
      return;
    }

    try {
      setMessage("Profil kaydediliyor.");
      const saved = await createCustomerProfile({
        idNumber: profile.idNumber,
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        city: profile.city,
        district: profile.district,
        neighborhood: profile.neighborhood,
        addressLine: profile.addressLine,
        addressNumber: profile.addressNumber
      });
      setCustomer(saved);
      setDraft(saved);
      clearVoiceContext();
      setMessage("Profil oluşturuldu. Ürününüzü ekleyin.");
      setStep("product");
    } catch (error) {
      setMessage(error.message || "Profil kaydedilemedi.");
    }
  }

  function submitProductSearch(event) {
    event.preventDefault();
    searchProducts(productQuery).catch((error) => setMessage(error.message || "Ürün aranamadı."));
  }

  function chooseProduct(product) {
    setSelectedProduct(product);
    setMessage("");
    setStep("product_confirm");
  }

  function addSelectedProduct() {
    if (!selectedProduct) return;
    setBasket((current) => {
      const existing = current.find((item) => item.product.id === selectedProduct.id);
      if (existing) {
        return current.map((item) => item.product.id === selectedProduct.id
          ? { ...item, quantity: item.quantity + 1 }
          : item);
      }
      return [...current, { product: selectedProduct, quantity: 1 }];
    });
    setSelectedProduct(null);
    setMatches([]);
    setProductQuery("");
    clearVoiceContext();
    setMessage("Ürün sepete eklendi.");
    setStep("basket");
  }

  function changeQuantity(productId, delta) {
    setBasket((current) => current.map((item) => item.product.id === productId
      ? { ...item, quantity: Math.max(1, item.quantity + delta) }
      : item));
  }

  function removeFromBasket(productId) {
    setBasket((current) => current.filter((item) => item.product.id !== productId));
  }

  function resetProductSearch() {
    setSelectedProduct(null);
    setMatches([]);
    setProductQuery("");
    clearVoiceContext();
    setMessage("");
    setStep("product");
  }

  function returnToProductSelection() {
    setSelectedProduct(null);
    clearVoiceContext();
    setMessage("");
    if (matches.length) {
      setStep("product_results");
      return;
    }
    resetProductSearch();
  }

  function returnToIdentity() {
    clearVoiceContext();
    setDraft(emptyCustomerDetails());
    setCustomer(null);
    setMessage("");
    setProductQuery("");
    setMatches([]);
    setSelectedProduct(null);
    setBasket([]);
    setOrderNumber("");
    setStep("identity");
  }

  function completeOrder() {
    setOrderNumber(String(Date.now()).slice(-6));
    setStep("complete");
  }

  function startOver() {
    clearVoiceContext();
    setStep("welcome");
    setDraft(emptyCustomerDetails());
    setCustomer(null);
    setMessage("");
    setProductQuery("");
    setMatches([]);
    setSelectedProduct(null);
    setBasket([]);
    setOrderNumber("");
  }

  return (
    <main className="customer-shell self-service-shell">
      <header className="customer-header">
        <div className="brand-lockup"><span className="brand-mark">R</span><div><strong>RapidAI</strong><span>Self servis</span></div></div>
        <div className="self-service-header-actions">
          {step !== "welcome" && (
            <button type="button" className={`self-service-debug-toggle ${debugOpen ? "active" : ""}`} onClick={() => setDebugOpen((open) => !open)}>
              <Bug size={16} /> Tanılama
            </button>
          )}
          <span className="self-service-basket-status" aria-label={`Sepette ${basketCount} ürün var`}><ShoppingBasket size={17} /> {basketCount}</span>
        </div>
      </header>

      <section className="customer-workspace self-service-workspace">
        {step !== "welcome" && <SelfServiceProgress step={step} />}

        {step === "welcome" && (
          <div className="self-service-welcome">
            <button type="button" className="primary self-service-start" onClick={() => setStep("identity")}>
              <Mic size={22} /> Alışverişe başla
            </button>
          </div>
        )}

        {debugOpen && step !== "welcome" && (
          <aside className="self-service-debug" aria-label="Ses ve API tanılama penceresi">
            <div className="self-service-debug-header">
              <div>
                <Bug size={18} />
                <div><strong>Ses ve API tanılama</strong><span>Son kayıt işleminin tarayıcı ve sunucu aşamaları</span></div>
              </div>
              <div>
                <button type="button" onClick={voice.clearDebugEvents}>Kayıtları temizle</button>
                <button type="button" className="icon-button" onClick={() => setDebugOpen(false)} aria-label="Tanılamayı kapat"><X size={16} /></button>
              </div>
            </div>

            <div className="self-service-debug-summary">
              <div><span>API</span><strong className={apiHealth.ok ? "ok" : "error"}>{apiHealth.loading ? "Kontrol ediliyor" : apiHealth.ok ? `Hazır · HTTP ${apiHealth.status}` : apiHealth.error || `HTTP ${apiHealth.status || "?"}`}</strong></div>
              <div><span>OpenAI</span><strong className={apiHealth.openaiConfigured ? "ok" : "error"}>{apiHealth.loading ? "Kontrol ediliyor" : apiHealth.openaiConfigured ? "Yapılandırılmış" : "Yapılandırılmamış"}</strong></div>
              <div><span>Güvenli bağlantı</span><strong className={window.isSecureContext ? "ok" : "error"}>{window.isSecureContext ? "Evet" : "Hayır"}</strong></div>
              <div><span>Durum</span><strong>{voice.starting ? "Mikrofon açılıyor" : voice.recording ? "Kayıt yapılıyor" : voice.loading ? "Sunucu işliyor" : "Hazır"}</strong></div>
            </div>

            <dl className="self-service-debug-details">
              <div><dt>Sayfa adımı</dt><dd>{step}</dd></div>
              <div><dt>Model</dt><dd>{apiHealth.transcriptionModel || "-"}</dd></div>
              <div><dt>Tarayıcı</dt><dd>{navigator.userAgent}</dd></div>
              <div><dt>Ses durumu</dt><dd>{voice.diagnostics || "-"}</dd></div>
              <div><dt>Giriş uyarısı</dt><dd>{voice.inputWarning || "Yok"}</dd></div>
              <div><dt>Ham transkripsiyon</dt><dd>{voice.rawTranscript || "Henüz yok"}</dd></div>
              <div><dt>Son kullanıcı mesajı</dt><dd>{message || "Yok"}</dd></div>
            </dl>

            <div className="self-service-debug-events">
              <strong>Olay akışı</strong>
              {voice.debugEvents.length ? voice.debugEvents.map((event, index) => (
                <div key={`${event.timestamp}-${index}`}>
                  <time>{new Date(event.timestamp).toLocaleTimeString("tr-TR")}</time>
                  <code>{event.stage}</code>
                  <pre>{JSON.stringify(Object.fromEntries(Object.entries(event).filter(([key]) => !["timestamp", "stage"].includes(key))), null, 2)}</pre>
                </div>
              )) : <p>Henüz ses olayı yok. Kaydı başlatıp durdurun.</p>}
            </div>
          </aside>
        )}

        {step === "identity" && (
          <div className="customer-stage self-service-stage">
            <h1>T.C. kimlik numaranızı söyleyin</h1>
            <VoiceToggle voice={voice} idleText="Kaydı başlat" activeText="Kaydı durdur" hideIdleText showRawTranscript />
            <form className="self-service-identity" onSubmit={(event) => { event.preventDefault(); lookupCustomer(); }}>
              <div className="customer-id-control">
                <input
                  id="self-id"
                  aria-label="T.C. kimlik numarası"
                  inputMode="numeric"
                  autoComplete="off"
                  value={draft.idNumber}
                  onChange={(event) => updateDraft("idNumber", event.target.value.replace(/\D/g, "").slice(0, 11))}
                  placeholder="11 hane"
                />
                <button className="primary" disabled={draft.idNumber.length !== 11}><Search size={18} /> Kontrol et</button>
              </div>
            </form>
            {message && <StatusMessage message={message} />}
          </div>
        )}

        {step === "registration_voice" && (
          <div className="customer-stage self-service-stage">
            <p className="stage-label">Kayıt</p>
            <h1>Müşteri bulunamadı</h1>
            <p className="stage-copy">Bilgilerinizi tamamlayın. Adınızı, soyadınızı, telefon numaranızı ve şehir ile ilçe dahil açık adresinizi söyleyin.</p>
            <div className="self-service-id-summary">
              <span>T.C. kimlik numarası</span>
              <strong>{draft.idNumber}</strong>
            </div>
            <VoiceToggle voice={voice} idleText="Bilgileri kaydet" activeText="Kaydı durdur" showRawTranscript />
            {message && <StatusMessage message={message} />}
            <button type="button" className="text-action" onClick={() => { setMessage(""); clearVoiceContext(); setStep("identity"); }}><ArrowLeft size={17} /> Kimliğe dön</button>
          </div>
        )}

        {step === "registration_review" && (
          <form className="customer-stage customer-review self-service-stage" onSubmit={submitRegistration}>
            <p className="stage-label">Bilgileri kontrol edin</p>
            <h1>Kayıt bilgileri</h1>
            <VoiceToggle voice={voice} idleText="Bilgileri kaydet" activeText="Kaydı durdur" compact showRawTranscript />
            <label htmlFor="self-registration-id">T.C. kimlik numarası</label>
            <input id="self-registration-id" className="identity-locked" value={draft.idNumber} disabled />
            <div className="customer-field-grid">
              <label htmlFor="self-first-name">Ad<input id="self-first-name" autoComplete="given-name" className={!draft.firstName ? "needs-attention" : ""} value={draft.firstName} onChange={(event) => updateDraft("firstName", event.target.value)} /></label>
              <label htmlFor="self-last-name">Soyad<input id="self-last-name" autoComplete="family-name" className={!draft.lastName ? "needs-attention" : ""} value={draft.lastName} onChange={(event) => updateDraft("lastName", event.target.value)} /></label>
            </div>
            <label htmlFor="self-phone">Telefon numarası</label>
            <input id="self-phone" inputMode="tel" autoComplete="tel" className={sanitizePhoneNumber(draft.phone).length < 10 ? "needs-attention" : ""} value={draft.phone} onChange={(event) => updateDraft("phone", event.target.value)} placeholder="05xx xxx xx xx" />
            <div className="customer-field-grid triple">
              <label htmlFor="self-city">Şehir<input id="self-city" autoComplete="address-level1" className={!draft.city ? "needs-attention" : ""} value={draft.city} onChange={(event) => updateDraft("city", event.target.value)} /></label>
              <label htmlFor="self-district">İlçe<input id="self-district" autoComplete="address-level2" className={!draft.district ? "needs-attention" : ""} value={draft.district} onChange={(event) => updateDraft("district", event.target.value)} /></label>
              <label htmlFor="self-neighborhood">Mahalle (opsiyonel)<input id="self-neighborhood" value={draft.neighborhood} onChange={(event) => updateDraft("neighborhood", event.target.value)} /></label>
            </div>
            <div className="customer-address-grid">
              <label htmlFor="self-address-line">Adres satırı (opsiyonel)<input id="self-address-line" autoComplete="street-address" value={draft.addressLine} onChange={(event) => updateDraft("addressLine", event.target.value)} placeholder="Cadde, sokak, site veya bina" /></label>
              <label htmlFor="self-address-number">Adres no (opsiyonel)<input id="self-address-number" value={draft.addressNumber} onChange={(event) => updateDraft("addressNumber", event.target.value)} placeholder="No" /></label>
            </div>
            {message && <StatusMessage message={message} />}
            <div className="stage-actions">
              <button className="primary" disabled={missingRegistrationFields.length > 0}><ArrowRight size={17} /> Devam et</button>
              <button type="button" onClick={() => { setMessage("Bilgilerinizi tekrar söyleyin."); clearVoiceContext(); setStep("registration_voice"); }}><RotateCcw size={17} /> Baştan söyle</button>
            </div>
          </form>
        )}

        {step === "product" && (
          <div className="customer-stage self-service-stage">
            <h1>Ürünü söyleyin</h1>
            <VoiceToggle voice={voice} idleText="Ürünü kaydet" activeText="Kaydı durdur" showRawTranscript />
            <form className="inline-entry" onSubmit={submitProductSearch}>
              <div className="input-action">
                <input id="self-product-query" aria-label="Ürün kodu veya model" placeholder="Ürün kodu veya model" value={productQuery} onChange={(event) => setProductQuery(event.target.value)} />
                <button className="icon-button primary" disabled={!productQuery.trim()} aria-label="Ürünü ara"><Search size={19} /></button>
              </div>
            </form>
            {message && <StatusMessage message={message} />}
            <button type="button" className="text-action" onClick={returnToIdentity}><ArrowLeft size={17} /> Kimliğe dön</button>
            {basket.length > 0 && <button type="button" className="text-action" onClick={() => setStep("basket")}><ShoppingBasket size={17} /> Sepete dön ({basketCount})</button>}
          </div>
        )}

        {step === "product_results" && (
          <div className="customer-stage self-service-stage wide-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürünü seçin</h1>
            <ProductResults matches={matches} selectedProduct={selectedProduct} onSelect={chooseProduct} />
            <VoiceToggle voice={voice} idleText="Numarayı kaydet" activeText="Kaydı durdur" compact showRawTranscript />
            {message && <StatusMessage message={message} />}
            <button type="button" className="text-action" onClick={resetProductSearch}><ArrowLeft size={17} /> Aramaya dön</button>
          </div>
        )}

        {step === "product_confirm" && selectedProduct && (
          <div className="customer-stage self-service-stage">
            <p className="stage-label">Ürün</p>
            <h1>Bu ürünü ekleyin</h1>
            <ProductCard product={selectedProduct} />
            <div className="stage-actions">
              <button className="primary" onClick={addSelectedProduct}><Plus size={17} /> Sepete ekle</button>
            </div>
            <button type="button" className="text-action" onClick={returnToProductSelection}><ArrowLeft size={17} /> Ürün seçimine dön</button>
          </div>
        )}

        {step === "basket" && (
          <div className="customer-stage self-service-stage">
            <h1>Sepetinizi kontrol edin</h1>
            {basket.length ? (
              <div className="self-service-basket">
                {basket.map((item) => (
                  <div className="self-service-basket-row" key={item.product.id}>
                    <div><small>{item.product.code}</small><strong>{item.product.name}</strong><span>{formatPrice(item.product.price)}</span></div>
                    <div className="basket-quantity" aria-label={`${item.product.name} adedi`}>
                      <button type="button" className="icon-button" onClick={() => changeQuantity(item.product.id, -1)} aria-label="Adedi azalt"><Minus size={16} /></button>
                      <strong>{item.quantity}</strong>
                      <button type="button" className="icon-button" onClick={() => changeQuantity(item.product.id, 1)} aria-label="Adedi artır"><Plus size={16} /></button>
                    </div>
                    <strong>{formatPrice(item.product.price * item.quantity)}</strong>
                    <button type="button" className="icon-button basket-remove" onClick={() => removeFromBasket(item.product.id)} aria-label="Ürünü kaldır"><Trash2 size={17} /></button>
                  </div>
                ))}
                <div className="basket-total"><span>Toplam</span><strong>{formatPrice(basketTotal)}</strong></div>
              </div>
            ) : <div className="empty">Sepetiniz boş.</div>}
            <div className="stage-actions">
              <button className="primary" disabled={!basket.length} onClick={() => setStep("checkout")}><ArrowRight size={17} /> Onaya geç</button>
            </div>
            <button type="button" className="text-action" onClick={resetProductSearch}><ArrowLeft size={17} /> Ürüne dön</button>
          </div>
        )}

        {step === "checkout" && customer && (
          <div className="customer-stage self-service-stage">
            <p className="stage-label">Onay</p>
            <h1>Siparişi onaylayın</h1>
            <CustomerCard customer={customer} masked />
            <div className="self-service-order-summary">
              {basket.map((item) => <div key={item.product.id}><span>{item.quantity} × {item.product.name}</span><strong>{formatPrice(item.product.price * item.quantity)}</strong></div>)}
              <div className="basket-total"><span>Toplam</span><strong>{formatPrice(basketTotal)}</strong></div>
            </div>
            <div className="stage-actions">
              <button className="primary" onClick={completeOrder}><Check size={17} /> Siparişi onayla</button>
            </div>
            <button type="button" className="text-action" onClick={() => setStep("basket")}><ArrowLeft size={17} /> Sepete dön</button>
          </div>
        )}

        {step === "complete" && (
          <div className="customer-state complete self-service-complete">
            <CheckCircle2 size={48} />
            <h1>Sipariş oluşturuldu</h1>
            <p>Sipariş numarası: {orderNumber}</p>
            <button className="primary" onClick={startOver}><RotateCcw size={17} /> Yeni alışveriş</button>
          </div>
        )}
      </section>
    </main>
  );
}

export { SelfServiceScreen };

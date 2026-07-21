import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Keyboard, Monitor, RotateCcw, Search, X } from "lucide-react";
import { fetchCustomerProfile, fetchCustomerProfiles } from "../api/customers.js";
import { customerIdErrorMessage, interpretCustomerIdTranscript, interpretTranscript } from "../api/interpretation.js";
import { RepShell } from "../components/RepShell.jsx";
import { CustomerCard, CustomerContext, PhaseIndicator, ProductCard, ProductContext, ProductResults, Summary } from "../components/SalesUI.jsx";
import { StatusMessage, Transcript, VoiceToggle } from "../components/VoiceControls.jsx";
import { useVoiceCapture } from "../hooks/useVoiceCapture.js";
import { loadCustomers, markDealerCustomer, saveCustomers } from "../lib/customerStorage.js";
import { getTerminalId } from "../lib/formatters.js";
import { exactProductFromCommand, findProducts, productByCode, productCatalogForInterpretation } from "../lib/productSearch.js";
function RepScreen({
  onNavigate,
  resetKey
}) {
  const [customers, setCustomers] = useState(loadCustomers);
  const [step, setStep] = useState("customer_id");
  const [transcript, setTranscript] = useState("");
  const [matches, setMatches] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [customer, setCustomer] = useState(null);
  const [message, setMessage] = useState("");
  const [saleConfirmed, setSaleConfirmed] = useState(false);
  const [terminalId] = useState(getTerminalId);
  const [session, setSession] = useState(null);
  const [productTextMode, setProductTextMode] = useState(false);
  const [productText, setProductText] = useState("");
  const sessionIdRef = useRef("");
  sessionIdRef.current = session?.id || "";

  const repVoice = useVoiceCapture(handleRepTranscript, (error) => setMessage(error));
  const customerDisplayUrl = `/customer?terminal=${encodeURIComponent(terminalId)}`;

  function applySession(nextSession) {
    if (!nextSession) {
      setSession(null);
      setSelectedProduct(null);
      setCustomerId("");
      setCustomer(null);
      setSaleConfirmed(false);
      setStep("customer_id");
      setMessage("Satış oturumunun süresi doldu. Yeni bir satış başlatın.");
      return;
    }

    setSession(nextSession);
    setSelectedProduct(nextSession.product || null);
    setCustomerId(nextSession.customerLookupId || "");
    setCustomer(nextSession.customer || null);
    setSaleConfirmed(nextSession.status === "sale_complete");

    if (nextSession.status === "product_input") setStep("product_input");
    if (nextSession.status === "product_confirm" && nextSession.product) setStep("product_confirm");
    if (nextSession.status === "customer_lookup") setStep("customer_id");
    if (nextSession.status === "customer_confirm") setStep("customer_confirm");
    if (["customer_onboarding", "customer_review"].includes(nextSession.status)) setStep("customer_wait");
    if (nextSession.status === "customer_complete" && nextSession.customer) {
      replaceCustomerProfile(nextSession.customer);
      setMessage("Müşteri kaydı tamamlandı. Ürün seçin.");
      setStep("product_input");
    }
    if (["sale_review", "sale_complete"].includes(nextSession.status)) setStep("sale_summary");
  }

  function replaceCustomerProfile(customerProfile) {
    if (!customerProfile?.idNumber) return;
    markDealerCustomer(customerProfile.idNumber);
    setCustomers((currentCustomers) => {
      const updatedCustomers = [
        ...currentCustomers.filter((item) => item.idNumber !== customerProfile.idNumber),
        customerProfile
      ];
      saveCustomers(updatedCustomers);
      return updatedCustomers;
    });
  }

  async function createSession() {
    const response = await fetch("/api/sales-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ terminalId })
    });
    if (!response.ok) throw new Error("Satış oturumu başlatılamadı.");
    const nextSession = await response.json();
    localStorage.setItem("activeSalesSessionId", nextSession.id);
    applySession(nextSession);
    return nextSession;
  }

  async function patchSession(patch) {
    if (!session?.id) throw new Error("Aktif satış oturumu bulunamadı. Yeni bir satış başlatın.");
    const response = await fetch(`/api/sales-sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      if (response.status === 404) applySession(null);
      throw new Error(payload.error || "Satış oturumu güncellenemedi.");
    }
    const nextSession = await response.json();
    applySession(nextSession);
    return nextSession;
  }

  function runAction(action) {
    void Promise.resolve()
      .then(action)
      .catch((error) => setMessage(error.message || "İşlem tamamlanamadı."));
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      if (!cancelled) await resetSale();
    }

    initialize().catch((error) => setMessage(error.message));
    return () => {
      cancelled = true;
    };
  }, [resetKey]);

  useEffect(() => {
    let cancelled = false;

    fetchCustomerProfiles()
      .then((profiles) => {
        if (cancelled) return;
        setCustomers(profiles);
        saveCustomers(profiles);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session?.id) return undefined;
    const observedSessionId = session.id;
    const events = new EventSource(`/api/sales-sessions/${observedSessionId}/events`);
    events.onmessage = (event) => {
      const nextSession = JSON.parse(event.data);
      if (!nextSession && sessionIdRef.current !== observedSessionId) return;
      applySession(nextSession);
    };
    events.onerror = () => setMessage("Ekran bağlantısı yeniden kuruluyor.");
    return () => events.close();
  }, [session?.id]);

  async function handleRepTranscript(text, pipelineId) {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (step === "customer_id") {
      setTranscript(trimmed);
      const result = await interpretCustomerIdTranscript(trimmed, pipelineId);
      if (result.success && /^\d{11}$/.test(result.idNumber)) {
        setCustomerId(result.idNumber);
        await checkCustomer(result.idNumber);
      } else {
        setCustomerId(result.error === "INVALID_ID" ? String(result.idNumber || "").replace(/\D/g, "") : "");
        setMessage(customerIdErrorMessage(result.error));
      }
      return;
    }

    await processProductText(trimmed);
  }

  async function processProductText(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setTranscript(trimmed);
    setProductText(trimmed);
    setProductTextMode(true);
    setSaleConfirmed(false);
    setMessage("");

    const interpreted = await interpretTranscript(trimmed, "product", {
      products: productCatalogForInterpretation()
    });
    const selection = Number(interpreted.selectionNumber) || 0;
    if (selection && matches[selection - 1]) {
      await selectProduct(matches[selection - 1].product);
      return;
    }

    const productQuery = String(interpreted.productQuery || "").trim();
    if (!productQuery) throw new Error("Yorumlama modeli ürün sorgusu üretmedi.");
    const interpretedProduct = productByCode(interpreted?.matchedProductCode);
    const matchConfidence = Number(interpreted.matchConfidence);
    if (interpretedProduct && Number.isFinite(matchConfidence) && matchConfidence >= 0.55) {
      setMatches([{ product: interpretedProduct, score: Math.round(matchConfidence * 100) }]);
      await selectProduct(interpretedProduct);
      return;
    }

    const found = findProducts(productQuery);
    const exactProduct = exactProductFromCommand(productQuery);
    setMatches(found);
    if (exactProduct) {
      await selectProduct(exactProduct);
    } else if (found.length === 1 && found[0].score > 70) {
      await selectProduct(found[0].product);
    } else {
      setSelectedProduct(null);
      setStep(found.length ? "product_choose" : "product_input");
      if (!found.length) setMessage("Katalogda eşleşme bulunamadı.");
    }
  }

  async function selectProduct(product) {
    await patchSession({ status: "product_confirm", product });
    setMessage("");
  }

  async function checkCustomer(idOverride) {
    const id = String(idOverride || customerId).trim();
    if (id.length !== 11) return;
    let found = customers.find((item) => item.idNumber === id) || null;
    if (!found) found = await fetchCustomerProfile(id);
    if (found) {
      await patchSession({ status: "customer_confirm", customerLookupId: id, customer: found });
      replaceCustomerProfile(found);
      setMessage("Müşteri kayıtlı.");
    } else {
      await startCustomerSignup(id);
    }
  }

  async function startCustomerSignup(idOverride) {
    const id = String(idOverride || customerId).replace(/\D/g, "").slice(0, 11);
    if (id.length !== 11) {
      setMessage("Kayıt başlatmak için 11 haneli T.C. kimlik numarası girin.");
      return;
    }

    await patchSession({
      status: "customer_onboarding",
      customerLookupId: id,
      customer: null,
      displayProgress: "ready"
    });
    setMessage("Müşteri kaydı ekranına gönderildi.");
  }

  async function cancelOnboarding() {
    await patchSession({ status: "customer_lookup", customerLookupId: "", customer: null, displayProgress: "waiting" });
    setTranscript("");
    setMessage("");
  }

  async function resetSale() {
    await createSession();
    setTranscript("");
    setMatches([]);
    setMessage("");
    setProductText("");
    setProductTextMode(false);
  }

  async function confirmSale() {
    await patchSession({ status: "sale_complete", displayProgress: "complete" });
  }

  async function continueToProduct() {
    await patchSession({ status: "product_input", product: null });
    setTranscript("");
    setMatches([]);
    setMessage("");
    setProductText("");
    setProductTextMode(false);
  }

  async function retryProduct() {
    await patchSession({ status: "product_input", product: null });
    setTranscript("");
    setMatches([]);
    setMessage("");
    setProductText("");
  }

  async function retryCustomerId() {
    await patchSession({ status: "customer_lookup", customerLookupId: "", customer: null });
    setTranscript("");
    setMessage("");
  }

  async function reviewSale() {
    await patchSession({ status: "sale_review" });
  }

  async function backToCustomer() {
    await patchSession({ status: "customer_lookup", customer: null, customerLookupId: "", product: null });
    setProductText("");
    setProductTextMode(false);
    setMatches([]);
    setTranscript("");
    setMessage("");
  }

  function submitProductText(event) {
    event.preventDefault();
    runAction(() => processProductText(productText));
  }

  const phase = ["customer_id", "customer_confirm", "customer_wait"].includes(step)
      ? "customer"
      : ["product_input", "product_choose", "product_confirm"].includes(step)
        ? "product"
        : "confirm";

  return (
    <RepShell
      active="sales"
      eyebrow="Satış akışı"
      title="Temsilci çalışma alanı"
      onNavigate={onNavigate}
      action={(
        <a className={`display-status ${session?.displayConnected ? "connected" : ""}`} href={customerDisplayUrl} target="_blank" rel="noreferrer">
            <span className="connection-dot" /><Monitor size={17} />
            {session?.displayConnected ? "Müşteri ekranı bağlı" : "Müşteri ekranını aç"}
        </a>
      )}
    >
        <PhaseIndicator phase={phase} />
        {customer && phase === "product" && <CustomerContext customer={customer} />}
        {selectedProduct && phase === "confirm" && <ProductContext product={selectedProduct} />}

        {step === "product_input" && (
          <div className="stage-content voice-content">
            <p className="stage-label">Ürün</p>
            <h1>Hangi ürünü ekliyorsunuz?</h1>
            <p className="stage-copy">Seçili müşteri için modeli, varyantı veya ürün kodunu söyleyin.</p>
            <VoiceToggle voice={repVoice} idleText="Kaydı başlat" activeText="Kaydı durdur" />
            {transcript && <Transcript text={transcript} />}
            {message && <StatusMessage message={message} />}
            {transcript && <button className="text-action" onClick={() => runAction(retryProduct)}><RotateCcw size={17} /> Tekrar söyle</button>}
            {productTextMode ? (
              <form className="inline-entry" onSubmit={submitProductText}>
                <label htmlFor="product-code">Ürün kodu veya model</label>
                <div className="input-action">
                  <input id="product-code" value={productText} onChange={(event) => setProductText(event.target.value)} autoFocus />
                  <button className="icon-button primary" disabled={!productText.trim()} aria-label="Ürünü ara"><ArrowRight size={19} /></button>
                </div>
              </form>
            ) : (
              <button className="text-action" onClick={() => setProductTextMode(true)}><Keyboard size={17} /> Kodla gir</button>
            )}
          </div>
        )}

        {step === "product_choose" && (
          <div className="stage-content wide-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürünü netleştirin</h1>
            <p className="stage-copy">Söylediğinize en yakın katalog kayıtları.</p>
            {transcript && <Transcript text={transcript} />}
            <ProductResults matches={matches} selectedProduct={selectedProduct} onSelect={(product) => runAction(() => selectProduct(product))} />
            <VoiceToggle voice={repVoice} idleText="Numarayı kaydet" activeText="Kaydı durdur" compact />
            <button className="text-action" onClick={() => runAction(retryProduct)}><ArrowLeft size={17} /> Baştan söyle</button>
          </div>
        )}

        {step === "product_confirm" && selectedProduct && (
          <div className="stage-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürün doğru mu?</h1>
            {transcript && <Transcript text={transcript} />}
            <ProductCard product={selectedProduct} />
            <div className="stage-actions">
              <button className="primary" onClick={() => runAction(reviewSale)}><Check size={16} /> Doğru, onaya geç</button>
              <button onClick={() => runAction(retryProduct)}><RotateCcw size={16} /> Tekrar söyle</button>
            </div>
          </div>
        )}

        {step === "customer_id" && (
          <div className="stage-content">
            <p className="stage-label">Müşteri</p>
            <h1>Müşteriyi bulun</h1>
            <div className="customer-lookup-layout">
              <form className="customer-id-form" onSubmit={(event) => { event.preventDefault(); runAction(checkCustomer); }}>
                <label htmlFor="customer-id">T.C. kimlik numarası</label>
                <div className="customer-id-control">
                  <input
                    id="customer-id"
                    inputMode="numeric"
                    autoComplete="off"
                    className={customerId.length > 0 && customerId.length !== 11 ? "needs-attention" : ""}
                    value={customerId}
                    onChange={(event) => setCustomerId(event.target.value.replace(/\D/g, "").slice(0, 11))}
                    placeholder="11 hane"
                    aria-invalid={customerId.length > 0 && customerId.length !== 11}
                    aria-describedby={customerId.length > 0 && customerId.length !== 11 ? "customer-id-error" : undefined}
                  />
                  <button className="primary" disabled={!session || customerId.length !== 11}><Search size={18} /> Kontrol et</button>
                </div>
                {customerId.length > 0 && customerId.length !== 11 && (
                  <p className="field-error" id="customer-id-error">Geçersiz T.C. kimlik numarası. 11 hane gerekli.</p>
                )}
              </form>

              <div className="customer-voice-utility">
                <span>Kimliği sesle al</span>
                {session && <VoiceToggle voice={repVoice} idleText="Kimliği kaydet" activeText="Kaydı durdur" compact />}
              </div>
            </div>
            {transcript && <Transcript text={transcript} />}
            {message && <StatusMessage message={message} />}
            {!session && <button className="primary" onClick={() => runAction(resetSale)}><RotateCcw size={17} /> Yeni satış başlat</button>}
            {transcript && session && <button className="text-action" onClick={() => runAction(retryCustomerId)}><RotateCcw size={17} /> Tekrar söyle</button>}
          </div>
        )}

        {step === "customer_confirm" && customer && (
          <div className="stage-content">
            <p className="stage-label">Müşteri</p>
            <h1>Müşteri bulundu</h1>
            <CustomerCard customer={customer} masked />
            <div className="stage-actions">
              <button className="primary" onClick={() => runAction(continueToProduct)}><Check size={16} /> Doğru, ürün seç</button>
              <button onClick={() => runAction(backToCustomer)}><ArrowLeft size={16} /> Farklı müşteri</button>
            </div>
          </div>
        )}

        {step === "customer_wait" && (
          <div className="stage-content waiting-content">
            <p className="stage-label">Müşteri</p>
            <div className={`connection-illustration ${session?.displayConnected ? "connected" : ""}`}><Monitor size={30} /></div>
            <h1>{session?.displayConnected ? "Müşteri bilgilerini giriyor" : "Müşteri ekranını açın"}</h1>
            <p className="stage-copy">
              {session?.displayConnected
                ? session?.displayProgress === "review" ? "Müşteri bilgilerini kontrol ediyor." : "Kayıt müşteri ekranında devam ediyor."
                : "Kayıt formunu ikinci ekranda açarak devam edin."}
            </p>
            {!session?.displayConnected && <a className="primary button-link" href={customerDisplayUrl} target="_blank" rel="noreferrer"><Monitor size={18} /> Müşteri ekranını aç</a>}
            <button className="text-action" onClick={() => runAction(cancelOnboarding)}><X size={17} /> Kaydı iptal et</button>
          </div>
        )}

        {step === "sale_summary" && (
          <div className="stage-content">
            <p className="stage-label">Onay</p>
            {saleConfirmed ? (
              <div className="completion-state">
                <CheckCircle2 size={48} />
                <h1>Satış tamamlandı</h1>
                <p className="stage-copy">Müşteri ekranındaki bilgiler temizlendi.</p>
                <button className="primary" onClick={() => runAction(resetSale)}><RotateCcw size={17} /> Yeni satış başlat</button>
              </div>
            ) : (
              <>
                <h1>Satışı kontrol edin</h1>
                <Summary selectedProduct={selectedProduct} customer={customer} />
                <div className="stage-actions">
                  <button className="primary" onClick={() => runAction(confirmSale)}><Check size={17} /> Satışı onayla</button>
                  <button onClick={() => runAction(retryProduct)}><RotateCcw size={17} /> Ürünü değiştir</button>
                  <button onClick={() => runAction(backToCustomer)}><ArrowLeft size={17} /> Müşteriyi değiştir</button>
                </div>
              </>
            )}
          </div>
        )}
    </RepShell>
  );
}

export { RepScreen };

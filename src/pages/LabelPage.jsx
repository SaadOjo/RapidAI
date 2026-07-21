import { useEffect, useState } from "react";
import { ArrowLeft, Plus, RotateCcw, Save, Search, X } from "lucide-react";
import { RepShell } from "../components/RepShell.jsx";
import { StatusMessage } from "../components/VoiceControls.jsx";
import { products } from "../data/catalog.js";
import { formatPrice, normalize } from "../lib/formatters.js";
import { applyAdjustment, buildDefaultLabelTemplate, buildInstallmentPlans, discountOptions, getAdjustmentOption, getLabelSizePreset, increaseOptions, installmentAmount, labelSizePresets, loadCustomLabelProducts, loadLabelTemplates, normalizeInstallmentPlans, normalizeLabelTemplate, recalculateInstallmentPlans, roundMoney, sanitizeCustomLabelProduct, saveCustomLabelProducts, saveLabelTemplates, withInstallments, withRecalculatedInstallments } from "../lib/labels.js";
function LabelWorkspace({ onNavigate }) {
  return (
    <RepShell
      active="labels"
      eyebrow="Etiket yönetimi"
      title="Ürün etiketleri"
      onNavigate={onNavigate}
      workspaceClassName="label-workspace"
    >
      <LabelManagementScreen />
    </RepShell>
  );
}

function LabelManagementScreen() {
  const [savedTemplates, setSavedTemplates] = useState(loadLabelTemplates);
  const [customProducts, setCustomProducts] = useState(loadCustomLabelProducts);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    code: "",
    brand: "",
    category: "",
    model: "",
    specs: "",
    price: "",
    stock: ""
  });
  const [brandFilter, setBrandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [bulkAdjustmentId, setBulkAdjustmentId] = useState("");
  const [customDiscountAmount, setCustomDiscountAmount] = useState("");
  const [customDiscountMode, setCustomDiscountMode] = useState("percent");
  const [customIncreaseAmount, setCustomIncreaseAmount] = useState("");
  const [customIncreaseMode, setCustomIncreaseMode] = useState("percent");

  const labelProducts = [...products, ...customProducts];
  const brandOptions = [...new Set(labelProducts.map((product) => product.brand))];
  const categoryOptions = [...new Set(labelProducts.map((product) => product.category))];
  const filteredProducts = labelProducts.filter((product) => {
    if (brandFilter && product.brand !== brandFilter) return false;
    if (categoryFilter && product.category !== categoryFilter) return false;
    if (!searchQuery.trim()) return true;
    const query = normalize(searchQuery);
    return normalize(`${product.name} ${product.code} ${product.brand} ${product.category} ${product.model}`).includes(query);
  });

  const selectedProduct = labelProducts.find((product) => product.id === selectedProductId) || null;
  const savedTemplate = selectedProduct
    ? normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct)
    : null;
  const activeSizePreset = getLabelSizePreset(draft?.sizePresetId);
  const selectedDiscountOption = discountOptions.find((option) => option.id === bulkAdjustmentId) || null;
  const selectedIncreaseOption = increaseOptions.find((option) => option.id === bulkAdjustmentId) || null;
  const isDirty = Boolean(selectedProduct && draft && JSON.stringify(draft) !== JSON.stringify(savedTemplate));

  useEffect(() => {
    if (!selectedProduct) {
      setDraft(null);
      return;
    }
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }, [selectedProductId]);

  function persistTemplate(productId, updater, successMessage = "") {
    const product = labelProducts.find((item) => item.id === productId);
    if (!product) return;
    const current = normalizeLabelTemplate(savedTemplates[productId], product);
    const updated = typeof updater === "function" ? updater(current) : updater;
    const normalized = normalizeLabelTemplate(updated, product);
    const nextTemplates = { ...savedTemplates, [productId]: normalized };
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId === productId) setDraft(normalized);
    if (successMessage) setMessage(successMessage);
  }

  function updateDraftField(key, value) {
    setDraft((current) => {
      if (!current) return current;
      if (key === "salePrice") {
        const salePrice = roundMoney(value);
        return withRecalculatedInstallments({ ...current, adjustmentId: "custom" }, salePrice);
      }
      if (key === "listPrice") {
        const listPrice = roundMoney(value);
        const option = getAdjustmentOption(current.adjustmentId);
        if (option) {
          const salePrice = applyAdjustment(listPrice, option.percent);
          return withRecalculatedInstallments({ ...current, listPrice }, salePrice);
        }
        if (current.salePrice === current.listPrice) {
          return withRecalculatedInstallments({ ...current, listPrice }, listPrice);
        }
        return { ...current, listPrice };
      }
      return { ...current, [key]: value };
    });
    setMessage("");
  }

  function updateInstallmentPlan(planId, field, value) {
    setDraft((current) => {
      if (!current) return current;
      const installments = current.installments.map((plan) => {
        if (plan.id !== planId) return plan;
        if (field === "months") {
          const months = Math.max(1, roundMoney(value));
          return { ...plan, months, amount: installmentAmount(current.salePrice, months) };
        }
        return { ...plan, amount: roundMoney(value) };
      });
      return withInstallments({ ...current, adjustmentId: "custom" }, installments);
    });
    setMessage("");
  }

  function addInstallmentPlan() {
    setDraft((current) => {
      if (!current) return current;
      const existingMonths = current.installments.map((plan) => plan.months);
      const months = [12, 18, 24].find((count) => !existingMonths.includes(count)) || Math.max(...existingMonths, 9) + 3;
      const installments = [
        ...current.installments,
        {
          id: `plan-custom-${Date.now()}`,
          months,
          amount: installmentAmount(current.salePrice, months)
        }
      ];
      return withInstallments({ ...current, adjustmentId: "custom" }, installments);
    });
    setMessage("");
  }

  function removeInstallmentPlan(planId) {
    setDraft((current) => {
      if (!current || current.installments.length <= 1) return current;
      return withInstallments(
        { ...current, adjustmentId: "custom" },
        current.installments.filter((plan) => plan.id !== planId)
      );
    });
    setMessage("");
  }

  function updateQuickPrice(productId, value) {
    const salePrice = roundMoney(value);
    persistTemplate(productId, (current) => ({
      ...withRecalculatedInstallments(current, salePrice),
      adjustmentId: "custom"
    }));
  }

  function applyPriceOption(option) {
    setDraft((current) => {
      if (!current) return current;
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      return { ...withRecalculatedInstallments(current, salePrice), adjustmentId: option.id };
    });
    setMessage("");
  }

  function commitBulkUpdate(update, successMessage) {
    if (!filteredProducts.length) return;
    const nextTemplates = { ...savedTemplates };
    for (const product of filteredProducts) {
      const current = normalizeLabelTemplate(nextTemplates[product.id], product);
      nextTemplates[product.id] = normalizeLabelTemplate(update(current), product);
    }
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId && nextTemplates[selectedProductId]) setDraft(nextTemplates[selectedProductId]);
    setMessage(successMessage);
  }

  function applyBulkOption(option) {
    if (!option) return;
    commitBulkUpdate((current) => {
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      return { ...withRecalculatedInstallments(current, salePrice), adjustmentId: option.id };
    }, `${filteredProducts.length} ürüne ${option.label.toLocaleLowerCase("tr-TR")} uygulandı.`);
  }

  function applyCustomBulkAdjustment(direction, mode, rawAmount) {
    const amount = roundMoney(rawAmount);
    if (!amount) return;
    commitBulkUpdate((current) => {
      const delta = mode === "percent" ? current.listPrice * (amount / 100) : amount;
      const salePrice = roundMoney(current.listPrice + (direction === "discount" ? -delta : delta));
      return {
        ...withRecalculatedInstallments(current, salePrice),
        adjustmentId: `custom-${direction}-${mode}-${amount}`
      };
    }, `${filteredProducts.length} ürüne ${amount} ${mode === "percent" ? "%" : "TL"} ${direction === "discount" ? "indirim" : "artış"} uygulandı.`);
  }

  function saveTemplate() {
    if (!selectedProduct || !draft) return;
    persistTemplate(selectedProduct.id, draft, "Etiket kaydedildi.");
  }

  function resetDraft() {
    if (!selectedProduct) return;
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }

  function resetToBasePrice() {
    setDraft((current) => current ? {
      ...withRecalculatedInstallments(current, current.listPrice),
      adjustmentId: "none"
    } : current);
    setMessage("");
  }

  function updateNewProductField(key, value) {
    setNewProduct((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  function addCustomProduct(event) {
    event.preventDefault();
    const product = sanitizeCustomLabelProduct({
      ...newProduct,
      id: `custom-${Date.now()}`
    });
    if (!product) {
      setMessage("Ürün adı, kod, marka, grup, model ve fiyat alanlarını tamamlayın.");
      return;
    }
    if (labelProducts.some((item) => normalize(item.code) === normalize(product.code))) {
      setMessage("Bu ürün kodu zaten kullanılıyor.");
      return;
    }
    const nextProducts = saveCustomLabelProducts([...customProducts, product]);
    setCustomProducts(nextProducts);
    setSelectedProductId(product.id);
    setShowProductForm(false);
    setNewProduct({ name: "", code: "", brand: "", category: "", model: "", specs: "", price: "", stock: "" });
    setMessage("Ürün eklendi.");
  }

  function removeCustomProduct(productId) {
    const nextProducts = saveCustomLabelProducts(customProducts.filter((product) => product.id !== productId));
    const nextTemplates = { ...savedTemplates };
    delete nextTemplates[productId];
    setCustomProducts(nextProducts);
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    setSelectedProductId("");
    setDraft(null);
    setMessage("Ürün kaldırıldı.");
  }

  return (
    <div className={`labels-layout ${selectedProduct ? "is-detail" : ""}`}>
      <aside className="label-product-panel">
        <div className="label-panel-title">
          <strong>Ürünler</strong>
          <div>
            <button type="button" className="label-panel-action" onClick={() => setShowProductForm((visible) => !visible)}>
              <Plus size={15} /> Ürün ekle
            </button>
            <span>{filteredProducts.length}</span>
          </div>
        </div>
        {showProductForm && (
          <form className="label-new-product" onSubmit={addCustomProduct}>
            <label htmlFor="new-product-name">Ürün adı</label>
            <input id="new-product-name" value={newProduct.name} onChange={(event) => updateNewProductField("name", event.target.value)} />

            <div className="label-new-product-grid">
              <div>
                <label htmlFor="new-product-code">Kod</label>
                <input id="new-product-code" value={newProduct.code} onChange={(event) => updateNewProductField("code", event.target.value)} />
              </div>
              <div>
                <label htmlFor="new-product-price">Fiyat</label>
                <input id="new-product-price" inputMode="numeric" value={newProduct.price} onChange={(event) => updateNewProductField("price", event.target.value.replace(/[^\d]/g, ""))} />
              </div>
            </div>

            <div className="label-new-product-grid">
              <div>
                <label htmlFor="new-product-brand">Marka</label>
                <input id="new-product-brand" value={newProduct.brand} onChange={(event) => updateNewProductField("brand", event.target.value)} />
              </div>
              <div>
                <label htmlFor="new-product-category">Grup</label>
                <input id="new-product-category" value={newProduct.category} onChange={(event) => updateNewProductField("category", event.target.value)} />
              </div>
            </div>

            <label htmlFor="new-product-model">Model</label>
            <input id="new-product-model" value={newProduct.model} onChange={(event) => updateNewProductField("model", event.target.value)} />
            <label htmlFor="new-product-specs">Özellikler</label>
            <input id="new-product-specs" value={newProduct.specs} onChange={(event) => updateNewProductField("specs", event.target.value)} placeholder="Virgülle ayırın" />
            <button className="primary"><Plus size={15} /> Ekle</button>
          </form>
        )}
        <input
          className="label-product-search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Kod veya ürün ara"
          aria-label="Ürün ara"
        />
        <div className="label-product-list">
          {filteredProducts.map((product) => (
            <button
              type="button"
              key={product.id}
              className={`label-product-option ${selectedProductId === product.id ? "active" : ""}`}
              onClick={() => setSelectedProductId(product.id)}
            >
              <strong>{product.name}</strong>
              <small>{product.code}</small>
            </button>
          ))}
          {!filteredProducts.length && <div className="label-empty">Ürün bulunamadı.</div>}
        </div>
      </aside>

      <section className="label-main-panel">
        {!selectedProduct && (
          <div className="label-overview">
            <section className="label-section label-bulk-section">
              <div className="label-section-heading">
                <div>
                  <p className="stage-label">Toplu işlem</p>
                  <h2>Fiyatları düzenle</h2>
                </div>
                <strong>{filteredProducts.length} ürün</strong>
              </div>

              <div className="label-filter-grid">
                <div>
                  <label htmlFor="brand-filter">Marka</label>
                  <select id="brand-filter" value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)}>
                    <option value="">Tüm markalar</option>
                    {brandOptions.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="category-filter">Ürün grubu</label>
                  <select id="category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    <option value="">Tüm ürün grupları</option>
                    {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              </div>

              <div className="label-adjustment-columns">
                <div className="label-adjustment-group">
                  <h3>İndirim</h3>
                  <div className="label-adjustment-options">
                    {discountOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={bulkAdjustmentId === option.id ? "active" : ""}
                        onClick={() => setBulkAdjustmentId(option.id)}
                      >
                        %{Math.abs(option.percent)}
                      </button>
                    ))}
                  </div>
                  <div className="label-custom-adjustment">
                    <input
                      inputMode="decimal"
                      value={customDiscountAmount}
                      onChange={(event) => setCustomDiscountAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel"
                      aria-label="Özel indirim"
                    />
                    <select value={customDiscountMode} onChange={(event) => setCustomDiscountMode(event.target.value)} aria-label="İndirim türü">
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedDiscountOption && !customDiscountAmount)}
                      onClick={() => selectedDiscountOption ? applyBulkOption(selectedDiscountOption) : applyCustomBulkAdjustment("discount", customDiscountMode, customDiscountAmount)}
                    >
                      Uygula
                    </button>
                  </div>
                </div>

                <div className="label-adjustment-group">
                  <h3>Artış</h3>
                  <div className="label-adjustment-options">
                    {increaseOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={bulkAdjustmentId === option.id ? "active" : ""}
                        onClick={() => setBulkAdjustmentId(option.id)}
                      >
                        +%{option.percent}
                      </button>
                    ))}
                  </div>
                  <div className="label-custom-adjustment">
                    <input
                      inputMode="decimal"
                      value={customIncreaseAmount}
                      onChange={(event) => setCustomIncreaseAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel"
                      aria-label="Özel artış"
                    />
                    <select value={customIncreaseMode} onChange={(event) => setCustomIncreaseMode(event.target.value)} aria-label="Artış türü">
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedIncreaseOption && !customIncreaseAmount)}
                      onClick={() => selectedIncreaseOption ? applyBulkOption(selectedIncreaseOption) : applyCustomBulkAdjustment("increase", customIncreaseMode, customIncreaseAmount)}
                    >
                      Uygula
                    </button>
                  </div>
                </div>
              </div>
              {message && <StatusMessage message={message} />}
            </section>

            <section className="label-section">
              <div className="label-section-heading">
                <div>
                  <p className="stage-label">Ürün bazında</p>
                  <h2>Etiket fiyatları</h2>
                </div>
              </div>
              <div className="label-price-list">
                {filteredProducts.map((product) => {
                  const template = normalizeLabelTemplate(savedTemplates[product.id], product);
                  return (
                    <div className="label-price-row" key={product.id}>
                      <div>
                        <strong>{product.name}</strong>
                        <small>{product.code}</small>
                      </div>
                      <span>{formatPrice(template.listPrice)}</span>
                      <div className="label-price-input">
                        <input
                          inputMode="numeric"
                          value={template.salePrice}
                          onChange={(event) => updateQuickPrice(product.id, event.target.value)}
                          aria-label={`${product.name} etiket fiyatı`}
                        />
                        <span>TL</span>
                      </div>
                      <button type="button" onClick={() => setSelectedProductId(product.id)}>Düzenle</button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {selectedProduct && draft && (
          <div className="label-detail">
            <div className="label-detail-toolbar">
              <button type="button" className="label-back-button" onClick={() => setSelectedProductId("")}>
                <ArrowLeft size={17} /> Ürün listesi
              </button>
              <div>
                <strong>{selectedProduct.name}</strong>
                <span>{selectedProduct.code}</span>
              </div>
              {selectedProduct.id.startsWith("custom-") && (
                <button type="button" className="label-remove-product" onClick={() => removeCustomProduct(selectedProduct.id)}>
                  <X size={16} /> Ürünü kaldır
                </button>
              )}
            </div>

            <div className="label-editor-grid">
              <div className="label-editor-fields">
                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">İçerik</p><h2>Etiket metinleri</h2></div>
                  </div>
                  <div className="label-field-grid">
                    <div>
                      <label htmlFor="label-product-name">Ürün adı</label>
                      <input id="label-product-name" value={draft.productName} onChange={(event) => updateDraftField("productName", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="label-code">Ürün kodu</label>
                      <input id="label-code" value={draft.code} onChange={(event) => updateDraftField("code", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="label-title">Üst başlık</label>
                      <input id="label-title" value={draft.title} onChange={(event) => updateDraftField("title", event.target.value)} placeholder="Örn. Haftanın ürünü" />
                    </div>
                    <div>
                      <label htmlFor="label-badge">Rozet</label>
                      <input id="label-badge" value={draft.badge} onChange={(event) => updateDraftField("badge", event.target.value)} placeholder="Örn. Yeni" />
                    </div>
                  </div>
                  <label htmlFor="label-subtitle">Alt başlık</label>
                  <input id="label-subtitle" value={draft.subtitle} onChange={(event) => updateDraftField("subtitle", event.target.value)} />
                  <label htmlFor="label-note">Etiket notu</label>
                  <textarea id="label-note" rows={3} value={draft.note} onChange={(event) => updateDraftField("note", event.target.value)} />
                </section>

                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">Format</p><h2>Boyut ve fiyat</h2></div>
                  </div>
                  <div className="label-size-options">
                    {labelSizePresets.map((preset) => (
                      <button
                        type="button"
                        key={preset.id}
                        className={draft.sizePresetId === preset.id ? "active" : ""}
                        onClick={() => updateDraftField("sizePresetId", preset.id)}
                      >
                        <strong>{preset.label}</strong>
                        <small>{preset.meta}</small>
                      </button>
                    ))}
                  </div>
                  <div className="label-field-grid">
                    <div>
                      <label htmlFor="list-price">Liste fiyatı</label>
                      <input id="list-price" inputMode="numeric" value={draft.listPrice} onChange={(event) => updateDraftField("listPrice", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="sale-price">Etiket fiyatı</label>
                      <input id="sale-price" inputMode="numeric" value={draft.salePrice} onChange={(event) => updateDraftField("salePrice", event.target.value)} />
                    </div>
                  </div>
                  <div className="label-adjustment-options detail-options">
                    {[...discountOptions, ...increaseOptions].map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={draft.adjustmentId === option.id ? "active" : ""}
                        onClick={() => applyPriceOption(option)}
                      >
                        {option.percent > 0 ? `+%${option.percent}` : `%${Math.abs(option.percent)}`}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">Ödeme</p><h2>Taksit tutarları</h2></div>
                    <button type="button" className="label-add-installment" onClick={addInstallmentPlan}>
                      <Plus size={16} /> Taksit ekle
                    </button>
                  </div>
                  <div className="installment-editor-list">
                    {draft.installments.map((plan) => (
                      <div className="installment-editor-row" key={plan.id}>
                        <label htmlFor={`installment-months-${plan.id}`}>Taksit</label>
                        <div className="label-inline-unit">
                          <input
                            id={`installment-months-${plan.id}`}
                            inputMode="numeric"
                            value={plan.months}
                            onChange={(event) => updateInstallmentPlan(plan.id, "months", event.target.value)}
                          />
                          <span>ay</span>
                        </div>
                        <label htmlFor={`installment-amount-${plan.id}`}>Aylık tutar</label>
                        <div className="label-price-input">
                          <input
                            id={`installment-amount-${plan.id}`}
                            inputMode="numeric"
                            value={plan.amount}
                            onChange={(event) => updateInstallmentPlan(plan.id, "amount", event.target.value)}
                          />
                          <span>TL</span>
                        </div>
                        <button
                          type="button"
                          className="icon-button"
                          disabled={draft.installments.length <= 1}
                          onClick={() => removeInstallmentPlan(plan.id)}
                          aria-label={`${plan.months} taksiti kaldır`}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <aside className="label-preview-column">
                <div className="label-preview-heading">
                  <div><p className="stage-label">Canlı önizleme</p><strong>{activeSizePreset.label}</strong></div>
                  <span>{activeSizePreset.meta}</span>
                </div>

                <div
                  className={`eink-label-preview label-size-${activeSizePreset.id}`}
                  style={{ aspectRatio: `${activeSizePreset.width} / ${activeSizePreset.height}` }}
                >
                  <div className="label-preview-header">
                    <div>
                      {draft.title && <p className="label-preview-eyebrow">{draft.title}</p>}
                      {draft.badge && <span className="label-preview-badge">{draft.badge}</span>}
                    </div>
                    <span className="label-preview-code">{draft.code}</span>
                  </div>
                  <div className="label-preview-product">
                    <h3>{draft.productName}</h3>
                    <p>{draft.subtitle}</p>
                  </div>
                  <div className="label-preview-price">
                    {draft.salePrice !== draft.listPrice && <span>{formatPrice(draft.listPrice)}</span>}
                    <strong>{formatPrice(draft.salePrice)}</strong>
                  </div>
                  <div className="label-preview-installments">
                    {draft.installments.map((plan) => (
                      <div key={plan.id}>
                        <span>{plan.months} taksit</span>
                        <strong>{formatPrice(plan.amount)}</strong>
                      </div>
                    ))}
                  </div>
                  {draft.note.trim() && <p className="label-preview-note">{draft.note}</p>}
                </div>

                <div className="label-save-actions">
                  <button type="button" className="primary" onClick={saveTemplate} disabled={!isDirty}>
                    <Save size={17} /> Etiketi kaydet
                  </button>
                  <button type="button" onClick={resetDraft} disabled={!isDirty}>
                    <RotateCcw size={17} /> Değişiklikleri geri al
                  </button>
                  <button type="button" className="text-action" onClick={resetToBasePrice}>
                    Liste fiyatına dön
                  </button>
                </div>
                {message && <StatusMessage message={message} />}
              </aside>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export { LabelWorkspace };

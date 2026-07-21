function sanitizeCustomLabelProduct(value = {}) {
  const name = String(value.name || "").trim().slice(0, 180);
  const code = String(value.code || "").trim().toLocaleUpperCase("tr-TR").slice(0, 80);
  const category = String(value.category || "").trim().slice(0, 80);
  const brand = String(value.brand || "").trim().slice(0, 80);
  const model = String(value.model || "").trim().slice(0, 80);
  const price = roundMoney(value.price);
  if (!name || !code || !category || !brand || !model || !price) return null;
  return {
    id: String(value.id || `custom-${Date.now()}`).replace(/[^a-zA-Z0-9-]/g, "-"),
    code,
    name,
    category,
    brand,
    model,
    specs: String(value.specs || "")
      .split(/[,\n]+/)
      .map((spec) => spec.trim())
      .filter(Boolean)
      .slice(0, 6),
    price,
    stock: roundMoney(value.stock)
  };
}

function loadCustomLabelProducts() {
  try {
    const parsed = JSON.parse(localStorage.getItem("customLabelProducts") || "[]");
    return Array.isArray(parsed) ? parsed.map(sanitizeCustomLabelProduct).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function saveCustomLabelProducts(items) {
  const productsToSave = Array.isArray(items) ? items.map(sanitizeCustomLabelProduct).filter(Boolean) : [];
  localStorage.setItem("customLabelProducts", JSON.stringify(productsToSave));
  return productsToSave;
}

const discountOptions = [
  { id: "discount-5", label: "%5 indirim", percent: -5 },
  { id: "discount-10", label: "%10 indirim", percent: -10 },
  { id: "discount-15", label: "%15 indirim", percent: -15 },
  { id: "discount-20", label: "%20 indirim", percent: -20 }
];

const increaseOptions = [
  { id: "increase-5", label: "+%5 artış", percent: 5 },
  { id: "increase-10", label: "+%10 artış", percent: 10 },
  { id: "increase-15", label: "+%15 artış", percent: 15 },
  { id: "increase-20", label: "+%20 artış", percent: 20 }
];

const labelSizePresets = [
  { id: "small", label: "Küçük", meta: '2.13\" · 250 × 122 px', width: 250, height: 122 },
  { id: "medium", label: "Orta", meta: '2.9\" · 296 × 128 px', width: 296, height: 128 },
  { id: "large", label: "Büyük", meta: '4.2\" · 400 × 300 px', width: 400, height: 300 }
];

function roundMoney(value) {
  const numeric = Number(String(value || "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
}

const defaultInstallmentMonths = [3, 6, 9];

function installmentAmount(price, months) {
  const amount = roundMoney(price);
  const count = Math.max(1, roundMoney(months));
  return Math.ceil(amount / count);
}

function buildInstallmentPlans(price, months = defaultInstallmentMonths) {
  return months.map((count) => ({
    id: `plan-${count}`,
    months: count,
    amount: installmentAmount(price, count)
  }));
}

function normalizeInstallmentPlans(template, salePrice) {
  const source = Array.isArray(template?.installments) && template.installments.length
    ? template.installments
    : defaultInstallmentMonths.map((months) => ({
        id: `plan-${months}`,
        months,
        amount: template?.[`installment${months}`]
      }));

  const normalized = source
    .map((plan, index) => {
      const months = Math.max(1, roundMoney(plan?.months || defaultInstallmentMonths[index] || 1));
      return {
        id: String(plan?.id || `plan-${months}-${index}`),
        months,
        amount: roundMoney(plan?.amount || installmentAmount(salePrice, months))
      };
    })
    .filter((plan) => plan.months > 0);

  return normalized.length ? normalized : buildInstallmentPlans(salePrice);
}

function recalculateInstallmentPlans(installments, salePrice) {
  return normalizeInstallmentPlans({ installments }, salePrice).map((plan) => ({
    ...plan,
    amount: installmentAmount(salePrice, plan.months)
  }));
}

function installmentLegacyFields(installments) {
  const legacy = {};
  for (const count of defaultInstallmentMonths) {
    const match = installments.find((plan) => plan.months === count);
    legacy[`installment${count}`] = match ? match.amount : installmentAmount(0, count);
  }
  return legacy;
}

function withInstallments(template, installments) {
  return {
    ...template,
    installments,
    ...installmentLegacyFields(installments)
  };
}

function withRecalculatedInstallments(template, salePrice) {
  return withInstallments(
    { ...template, salePrice },
    recalculateInstallmentPlans(template.installments, salePrice)
  );
}

function getLabelSizePreset(id) {
  return labelSizePresets.find((preset) => preset.id === id) || labelSizePresets[1];
}

function buildDefaultLabelTemplate(product) {
  const listPrice = roundMoney(product.price);
  const installments = buildInstallmentPlans(listPrice);
  return {
    productId: product.id,
    productName: product.name,
    code: product.code,
    title: "",
    subtitle: `${product.category} · ${product.model}`,
    badge: "",
    sizePresetId: "medium",
    listPrice,
    salePrice: listPrice,
    note: "Taksit seçenekleri geçerlidir.",
    adjustmentId: "none",
    installments,
    ...installmentLegacyFields(installments)
  };
}

function normalizeLabelTemplate(template, product) {
  const baseTemplate = buildDefaultLabelTemplate(product);
  const salePrice = roundMoney(template?.salePrice ?? template?.price ?? baseTemplate.salePrice);
  const listPrice = roundMoney(template?.listPrice ?? baseTemplate.listPrice);
  const installments = normalizeInstallmentPlans(template, salePrice);
  const note =
    template?.note === "3, 6 ve 9 taksit seçenekleri geçerlidir."
      ? baseTemplate.note
      : template?.note ?? baseTemplate.note;

  return {
    ...baseTemplate,
    ...template,
    productId: product.id,
    productName: template?.productName || product.name,
    code: template?.code || product.code,
    title: template?.title || "",
    subtitle: template?.subtitle || baseTemplate.subtitle,
    badge: template?.badge || "",
    sizePresetId: template?.sizePresetId || baseTemplate.sizePresetId,
    note,
    listPrice,
    salePrice,
    installments,
    ...installmentLegacyFields(installments),
    adjustmentId: template?.adjustmentId || "none"
  };
}

function loadLabelTemplates() {
  try {
    return JSON.parse(localStorage.getItem("productLabelTemplates") || "{}");
  } catch {
    return {};
  }
}

function saveLabelTemplates(templates) {
  localStorage.setItem("productLabelTemplates", JSON.stringify(templates));
}

function getAdjustmentOption(id) {
  return [...discountOptions, ...increaseOptions].find((option) => option.id === id) || null;
}

function applyAdjustment(listPrice, percent) {
  return roundMoney(roundMoney(listPrice) * (1 + percent / 100));
}

export { sanitizeCustomLabelProduct, loadCustomLabelProducts, saveCustomLabelProducts, discountOptions, increaseOptions, labelSizePresets, roundMoney, installmentAmount, buildInstallmentPlans, normalizeInstallmentPlans, recalculateInstallmentPlans, withInstallments, withRecalculatedInstallments, getLabelSizePreset, buildDefaultLabelTemplate, normalizeLabelTemplate, loadLabelTemplates, saveLabelTemplates, getAdjustmentOption, applyAdjustment };

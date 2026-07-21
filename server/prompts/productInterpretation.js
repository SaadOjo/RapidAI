const productInterpretationPrompt =
  "Türkçe perakende satış konuşmasından yalnızca ürün arama veya ekrandaki ürün seçimini yapılandır. " +
  "Verilen katalogdan en yakın ürünü bul. Kod, marka, model, ekran boyutu, teknoloji, kapasite, devir ve ürün tipi ipuçlarını birlikte değerlendir. " +
  "selectionNumber sadece kullanıcı ekrandaki sonuçlardan birinci/ikinci/üçüncü/dördüncü gibi bir seçenek seçiyorsa dolsun; 55 inç, 120 Hz, 9 kg gibi ürün özelliklerinden selectionNumber çıkarma. " +
  "Belirsizse matchedProductCode boş kalsın ve matchConfidence düşük olsun. Katalogda olmayan ürün kodu uydurma.";

const productInterpretationSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    intent: {
      type: "string",
      enum: ["product_search", "product_select", "unknown"]
    },
    productQuery: { type: "string" },
    selectionNumber: { type: "integer" },
    matchedProductCode: { type: "string" },
    matchConfidence: { type: "number" },
    matchReason: { type: "string" },
    confidence: { type: "number" }
  },
  required: [
    "intent",
    "productQuery",
    "selectionNumber",
    "matchedProductCode",
    "matchConfidence",
    "matchReason",
    "confidence"
  ]
};

export { productInterpretationPrompt, productInterpretationSchema };

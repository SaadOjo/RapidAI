async function interpretTranscript(text, mode, context = {}) {
  const response = await fetch("/api/interpret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, mode, ...context })
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Konuşma yorumlanamadı.");
  }
  return response.json();
}

function logPipeline(stage, payload) {
  console.info(`[pipeline] ${stage}`, payload);
}

async function interpretCustomerIdTranscript(text, pipelineId) {
  logPipeline("customer_id.request", { pipelineId, text });
  const response = await fetch("/api/interpret/customer-id", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, pipelineId })
  });
  const data = await response.json().catch(() => ({ success: false, idNumber: "", error: "GENERAL_ERROR" }));
  logPipeline("customer_id.response", data);
  if (!response.ok && !data.error) throw new Error("Kimlik numarası işlenemedi.");
  return data;
}

async function interpretCustomerDetailsTranscript(text, pipelineId) {
  const body = { text, pipelineId };
  logPipeline("customer_details.request", { pipelineId, text });
  const response = await fetch("/api/interpret/customer-details", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({ success: false, details: {}, error: "GENERAL_ERROR" }));
  logPipeline("customer_details.response", data);
  if (!response.ok && !data.error) throw new Error("Müşteri bilgileri işlenemedi.");
  return data;
}

function customerIdErrorMessage(error) {
  if (error === "NO_ID_FOUND") return "T.C. kimlik numarası bulunamadı.";
  if (error === "INVALID_ID") return "T.C. kimlik numarası kesin olarak 11 haneye dönüştürülemedi.";
  return "T.C. kimlik numarası işlenemedi.";
}

function customerDetailsErrorMessage(error) {
  if (error === "NO_DETAILS_FOUND") return "Müşteri kayıt bilgisi bulunamadı.";
  if (error === "MISSING_REQUIRED_FIELDS") return "Zorunlu alanlardan bazıları eksik.";
  return "Müşteri bilgileri işlenemedi.";
}

export { interpretTranscript, interpretCustomerIdTranscript, interpretCustomerDetailsTranscript, customerIdErrorMessage, customerDetailsErrorMessage };

import multer from "multer";
import { sanitizeExtractedCustomerDetails } from "../customerDetails.js";
import { getOpenAIClient, transcribeWithOpenAI } from "../openai.js";
import { errorLogPayload, logPipeline, pipelineDebugEnabled, pipelineEvents, pipelineId } from "../pipeline.js";
import { customerDetailFields, customerDetailsPrompt, customerDetailsSchema } from "../prompts/customerDetails.js";
import { customerIdPrompt, customerIdSchema } from "../prompts/customerId.js";
import { productInterpretationPrompt, productInterpretationSchema } from "../prompts/productInterpretation.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});

function catalogFromRequest(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 100).map((product) => ({
    code: String(product?.code || "").slice(0, 80),
    name: String(product?.name || "").slice(0, 180),
    category: String(product?.category || "").slice(0, 80),
    brand: String(product?.brand || "").slice(0, 80),
    model: String(product?.model || "").slice(0, 80),
    specs: Array.isArray(product?.specs)
      ? product.specs.map((spec) => String(spec).slice(0, 80)).slice(0, 12)
      : []
  }));
}

function registerAiRoutes(app) {
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    interpretProvider: process.env.INTERPRET_PROVIDER || "unconfigured",
    pipelineDebugEnabled,
    transcriptionModel: process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe",
    interpretModel: process.env.OPENAI_INTERPRET_MODEL || "gpt-5.4-mini-2026-03-17",
    reasoningEffort: process.env.OPENAI_REASONING_EFFORT || "none"
  });
});

app.get("/api/debug/pipeline", (req, res) => {
  const remoteAddress = String(req.socket.remoteAddress || "");
  const localRequest = remoteAddress === "::1" || remoteAddress === "127.0.0.1" || remoteAddress === "::ffff:127.0.0.1";
  if (!pipelineDebugEnabled || !localRequest) {
    res.status(403).json({ error: "Pipeline logs are available only from localhost in development." });
    return;
  }

  const requestedId = String(req.query.pipelineId || "");
  res.json(requestedId ? pipelineEvents.filter((event) => event.pipelineId === requestedId) : pipelineEvents);
});

app.post("/api/transcribe", upload.single("audio"), async (req, res) => {
  const id = pipelineId(req.body?.pipelineId);
  if (!req.file) {
    logPipeline(id, "transcription.error", { error: { status: 400, message: "audio dosyası gerekli." } });
    res.status(400).json({ pipelineId: id, error: "audio dosyası gerekli." });
    return;
  }

  logPipeline(id, "transcription.request", {
    model: process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe",
    audio: {
      filename: req.file.originalname,
      mimeType: req.file.mimetype,
      bytes: req.file.size
    }
  });

  try {
    const requestedProvider = String(req.body?.provider || "").toLowerCase();
    if (requestedProvider && requestedProvider !== "openai") {
      logPipeline(id, "transcription.error", { error: { status: 400, message: "Yalnızca OpenAI transkripsiyonu destekleniyor." } });
      res.status(400).json({ pipelineId: id, error: "Yalnızca OpenAI transkripsiyonu destekleniyor." });
      return;
    }

    const openai = getOpenAIClient();
    if (!openai) {
      logPipeline(id, "transcription.error", { error: { status: 503, message: "OPENAI_API_KEY tanımlı değil." } });
      res.status(503).json({ pipelineId: id, error: "OPENAI_API_KEY tanımlı değil." });
      return;
    }

    const transcription = await transcribeWithOpenAI(openai, req.file);
    const result = { pipelineId: id, source: "openai", text: transcription.text || "" };
    logPipeline(id, "transcription.response", result);
    res.json(result);
  } catch (error) {
    logPipeline(id, "transcription.error", { error: errorLogPayload(error) });
    res.status(500).json({ pipelineId: id, error: error.message || "Transkripsiyon başarısız." });
  }
});

app.post("/api/interpret/customer-id", async (req, res) => {
  const id = pipelineId(req.body?.pipelineId);
  const text = String(req.body?.text || "").trim();
  logPipeline(id, "customer_id.request", {
    model: process.env.OPENAI_INTERPRET_MODEL || "gpt-5.4-mini-2026-03-17",
    text
  });
  if (!text) {
    const result = { pipelineId: id, success: false, idNumber: "", error: "NO_ID_FOUND" };
    logPipeline(id, "customer_id.response", result);
    res.status(400).json(result);
    return;
  }

  const openai = getOpenAIClient();
  if (!openai) {
    const result = { pipelineId: id, success: false, idNumber: "", error: "GENERAL_ERROR" };
    logPipeline(id, "customer_id.response", result);
    res.status(503).json(result);
    return;
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_INTERPRET_MODEL || "gpt-5.4-mini-2026-03-17",
      reasoning: { effort: process.env.OPENAI_REASONING_EFFORT || "none" },
      store: false,
      input: [
        {
          role: "system",
          content: customerIdPrompt
        },
        {
          role: "user",
          content: text
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "customer_id_extraction",
          strict: true,
          schema: customerIdSchema
        }
      }
    });

    logPipeline(id, "customer_id.model_response", { outputText: response.output_text });
    const result = JSON.parse(response.output_text);
    const detectedIdNumber = String(result.idNumber || "").replace(/\D/g, "");
    if (/^\d{11}$/.test(detectedIdNumber)) {
      const normalized = { pipelineId: id, success: true, idNumber: detectedIdNumber, error: null };
      logPipeline(id, "customer_id.response", normalized);
      res.json(normalized);
      return;
    }

    if (detectedIdNumber) {
      const normalized = { pipelineId: id, success: false, idNumber: detectedIdNumber, error: "INVALID_ID" };
      logPipeline(id, "customer_id.response", normalized);
      res.json(normalized);
      return;
    }

    const normalized = { pipelineId: id, success: false, idNumber: "", error: "NO_ID_FOUND" };
    logPipeline(id, "customer_id.response", normalized);
    res.json(normalized);
  } catch (error) {
    logPipeline(id, "customer_id.error", { error: errorLogPayload(error) });
    res.status(500).json({ pipelineId: id, success: false, idNumber: "", error: "GENERAL_ERROR" });
  }
});

app.post("/api/interpret/customer-details", async (req, res) => {
  const id = pipelineId(req.body?.pipelineId);
  const text = String(req.body?.text || "").trim();
  const fields = Object.keys(customerDetailFields);
  const emptyDetails = Object.fromEntries(fields.map((field) => [field, ""]));
  logPipeline(id, "customer_details.request", {
    model: process.env.OPENAI_INTERPRET_MODEL || "gpt-5.4-mini-2026-03-17",
    text
  });

  if (!text) {
    const result = { pipelineId: id, success: false, details: emptyDetails, error: "NO_DETAILS_FOUND" };
    logPipeline(id, "customer_details.response", result);
    res.status(400).json(result);
    return;
  }

  const openai = getOpenAIClient();
  if (!openai) {
    const result = { pipelineId: id, success: false, details: emptyDetails, error: "GENERAL_ERROR" };
    logPipeline(id, "customer_details.response", result);
    res.status(503).json(result);
    return;
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_INTERPRET_MODEL || "gpt-5.4-mini-2026-03-17",
      reasoning: { effort: process.env.OPENAI_REASONING_EFFORT || "none" },
      store: false,
      input: [
        { role: "system", content: customerDetailsPrompt() },
        { role: "user", content: text }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "customer_details_patch",
          strict: true,
          schema: customerDetailsSchema()
        }
      }
    });

    logPipeline(id, "customer_details.model_response", { outputText: response.output_text });
    const modelResult = JSON.parse(response.output_text);
    const details = sanitizeExtractedCustomerDetails(modelResult.details, fields);
    const extractedAny = fields.some((field) => Boolean(details[field]));

    const result = extractedAny
      ? { pipelineId: id, success: true, details, error: null }
      : { pipelineId: id, success: false, details, error: "NO_DETAILS_FOUND" };

    logPipeline(id, "customer_details.response", {
      ...result,
      extractedFields: fields.filter((field) => Boolean(details[field]))
    });
    res.json(result);
  } catch (error) {
    logPipeline(id, "customer_details.error", { error: errorLogPayload(error) });
    res.status(500).json({ pipelineId: id, success: false, details: emptyDetails, error: "GENERAL_ERROR" });
  }
});

app.post("/api/interpret", async (req, res) => {
  const text = String(req.body?.text || "").trim();
  const mode = String(req.body?.mode || "general");
  const productCatalog = catalogFromRequest(req.body?.products);
  if (!text) {
    res.status(400).json({ error: "text gerekli." });
    return;
  }

  if (process.env.INTERPRET_PROVIDER !== "openai") {
    res.status(503).json({ error: "INTERPRET_PROVIDER=openai olarak yapılandırılmalı." });
    return;
  }

  const openai = getOpenAIClient();
  if (!openai) {
    res.status(503).json({ error: "OPENAI_API_KEY tanımlı değil." });
    return;
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_INTERPRET_MODEL || "gpt-5.4-mini-2026-03-17",
      reasoning: { effort: process.env.OPENAI_REASONING_EFFORT || "none" },
      store: false,
      input: [
        {
          role: "system",
          content: productInterpretationPrompt
        },
        {
          role: "user",
          content: JSON.stringify({ mode, text, products: productCatalog })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "sales_voice_interpretation",
          strict: true,
          schema: productInterpretationSchema
        }
      }
    });

    const interpreted = JSON.parse(response.output_text);
    res.json({ source: "openai", ...interpreted });
  } catch (error) {
    res.status(500).json({ error: error.message || "Yorumlama başarısız." });
  }
});
}

export { catalogFromRequest, registerAiRoutes };

import { randomUUID } from "node:crypto";

const pipelineDebugEnabled = process.env.PIPELINE_DEBUG === "true" || process.env.NODE_ENV !== "production";
const pipelineEvents = [];

function pipelineId(value) {
  const normalized = String(value || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 80);
  return normalized || randomUUID();
}

function logPipeline(id, stage, payload = {}) {
  if (!pipelineDebugEnabled) return;
  const event = {
    timestamp: new Date().toISOString(),
    pipelineId: id,
    stage,
    ...payload
  };
  pipelineEvents.push(event);
  if (pipelineEvents.length > 100) pipelineEvents.splice(0, pipelineEvents.length - 100);
  console.info(`[pipeline] ${JSON.stringify(event)}`);
}

function errorLogPayload(error) {
  return {
    name: String(error?.name || "Error"),
    status: Number(error?.status) || 500,
    message: String(error?.message || "Unknown error")
  };
}

export { errorLogPayload, logPipeline, pipelineDebugEnabled, pipelineEvents, pipelineId };

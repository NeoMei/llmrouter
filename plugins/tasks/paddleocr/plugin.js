const MODEL = "PaddleOCR-VL-1.8";
const LEGACY_MODEL = "PaddleOCR-VL-1.6";
const JOBS_PATH = "/api/v2/ocr/jobs";
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const RESULT_HOSTS = ["paddleocr-store.bj.bcebos.com", "paddleocr-store-2.bj.bcebos.com", "paddleocr-store-6.bj.bcebos.com"];

export const meta = {
  apiVersion: 1,
  key: "paddleocr",
  name: "PaddleOCR",
  version: "1.0.0",
  author: { name: "LLMRouter" },
  models: [MODEL, LEGACY_MODEL],
  allowedHosts: RESULT_HOSTS,
  fetchMode: "per_task",
  routes: [
    { method: "POST", path: JOBS_PATH, type: "submit", action: "ocr", decode: "decodeJob", render: "jobCreated" },
    { method: "GET", path: JOBS_PATH + "/:task_id", type: "query", render: "jobStatus" },
  ],
};

function jobsURL(baseUrl) {
  const base = String(baseUrl || "").replace(/\/+$/, "");
  return base.endsWith(JOBS_PATH) ? base : base + JOBS_PATH;
}

function optionalPayload(value) {
  if (value === undefined) return "{}";
  if (typeof value !== "string" || value.length > 65536) throw new Error("invalid optionalPayload");
  const parsed = JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("optionalPayload must be a JSON object");
  return JSON.stringify(parsed);
}

function singleUpload(files) {
  const file = (files || [])[0];
  if (!file || files.length !== 1 || file.field !== "file" || !Number.isSafeInteger(file.size) || file.size < 1 || file.size > MAX_FILE_BYTES) {
    throw new Error("one OCR file up to 20 MiB is required");
  }
  return file;
}

function envelope(body) {
  if (!body || body.code !== 0 || !body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    throw new Error("invalid PaddleOCR response");
  }
  return body.data;
}

function jobId(id) {
  if (typeof id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,199}$/.test(id)) throw new Error("invalid PaddleOCR job id");
  return id;
}

export function buildSubmitRequest(ctx) {
  const file = singleUpload(ctx.files);
  const request = ctx.requestBody || {};
  return {
    url: jobsURL(ctx.baseUrl),
    method: "POST",
    headers: { Authorization: "Bearer " + ctx.apiKey },
    bodyType: "multipart",
    parts: [
      { name: "model", value: ctx.upstreamModel || MODEL },
      { name: "optionalPayload", value: optionalPayload(request.optionalPayload) },
      { name: "file", fileRef: file.ref },
    ],
    action: "ocr",
  };
}

export function parseSubmitResponse(ctx, response) {
  if (response.statusCode !== 200) throw new Error("PaddleOCR submission failed");
  const id = jobId(envelope(response.body).jobId);
  return { taskId: id, taskData: { code: 0, data: { jobId: id } } };
}

export function buildQueryRequest(ctx) {
  return {
    url: jobsURL(ctx.baseUrl) + "/" + encodeURIComponent(jobId(ctx.taskId)),
    method: "GET",
    headers: { Authorization: "Bearer " + ctx.apiKey },
  };
}

function resultURL(body) {
  const url = body && body.data && body.data.resultUrl && body.data.resultUrl.jsonUrl;
  return typeof url === "string" && url.startsWith("https://") ? url : "";
}

export function parseTaskResult(ctx, body) {
  const data = envelope(body);
  if (data.jobId !== undefined && jobId(data.jobId) !== ctx.taskId) throw new Error("PaddleOCR job id mismatch");
  switch (String(data.state || "").toLowerCase()) {
    case "pending": return { status: "QUEUED" };
    case "running": return { status: "IN_PROGRESS" };
    case "done":
      if (!resultURL(body)) throw new Error("PaddleOCR result unavailable");
      return { status: "SUCCESS", progress: "100%" };
    case "failed": return { status: "FAILURE", reason: "PaddleOCR job failed" };
    default: throw new Error("unrecognized PaddleOCR job state");
  }
}

export function listArtifacts(task) {
  return task.status === "SUCCESS" && resultURL(task.data)
    ? [{ key: "document", type: "file", mimeType: "application/x-ndjson" }]
    : [];
}

export function buildContentRequest(ctx) {
  const url = resultURL(ctx.data);
  if (ctx.artifactKey !== "document" || !url) throw new Error("artifact_not_found");
  return { url, method: ctx.clientRequest.method, credentialless: true };
}

export const native = {
  decodeJob(ctx) {
    const body = ctx.body;
    if (!body || body.kind !== "multipart") throw new Error("PaddleOCR requires a multipart file upload");
    singleUpload(body.files);
    const fields = body.fields || {};
    for (const name of Object.keys(fields)) {
      if (!["model", "optionalPayload"].includes(name) || fields[name].length !== 1) throw new Error("invalid OCR form field");
    }
    const model = fields.model && fields.model[0];
    if (typeof model !== "string" || model.trim() === "") throw new Error("model is required");
    const value = optionalPayload(fields.optionalPayload && fields.optionalPayload[0]);
    return { kind: "submit", model, requestBody: { model, optionalPayload: value } };
  },
  jobCreated(ctx, task) {
    return { code: 0, msg: "", data: { jobId: task.task_id } };
  },
  jobStatus(ctx, task) {
    const states = { IN_PROGRESS: "running", SUCCESS: "done", FAILURE: "failed" };
    const state = states[task.status] || "pending";
    const progress = task.data && task.data.data && task.data.data.extractProgress || {};
    const totalPages = Number.isSafeInteger(progress.totalPages) && progress.totalPages >= 0 ? progress.totalPages : 0;
    const extractedPages = Number.isSafeInteger(progress.extractedPages) && progress.extractedPages >= 0 ? Math.min(progress.extractedPages, totalPages) : 0;
    const data = { jobId: task.task_id, state, extractProgress: { totalPages, extractedPages } };
    if (state === "done") {
      const artifact = ctx.artifacts && ctx.artifacts.document;
      if (!artifact || !artifact.url) throw new Error("artifact_not_found");
      data.resultUrl = { jsonUrl: artifact.url };
    }
    return { code: 0, msg: "", data };
  },
};

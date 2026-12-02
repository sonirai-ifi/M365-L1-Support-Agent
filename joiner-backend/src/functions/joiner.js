const { app } = require("@azure/functions");
const { getGraphService } = require("../services/graphServiceFactory");
const { validateRequest, createPreview, executeJoiner } = require("../services/joinerService");
const { ok, fail } = require("../models/apiResponse");
const { jsonResponse, readJsonBody, withErrorHandling } = require("../middleware/http");

async function validateHandler(request) {
  const body = await readJsonBody(request);
  if (!body) {
    return jsonResponse(400, fail("validation_error", "JSON body is required."));
  }
  const { service, reason } = getGraphService();
  const result = await validateRequest(service, body);
  if (!result.valid) {
    return jsonResponse(
      400,
      fail("validation_failed", "Joiner request validation failed.", {
        ...result,
        graphMode: service.mode,
        sourceReason: reason
      })
    );
  }
  return jsonResponse(200, ok(result, { graphMode: service.mode, sourceReason: reason }));
}

async function previewHandler(request) {
  const body = await readJsonBody(request);
  if (!body) {
    return jsonResponse(400, fail("validation_error", "JSON body is required."));
  }
  const { service, reason } = getGraphService();
  const preview = await createPreview(service, body);
  return jsonResponse(200, ok(preview, { graphMode: service.mode, sourceReason: reason }));
}

async function createHandler(request) {
  const body = await readJsonBody(request);
  if (!body) {
    return jsonResponse(400, fail("validation_error", "JSON body is required."));
  }
  const { service, reason } = getGraphService();
  const result = await executeJoiner(service, body);
  if (result.statusCode >= 400) {
    return jsonResponse(
      result.statusCode,
      fail("joiner_execution_failed", "Joiner execution did not complete successfully.", {
        execution: result.execution,
        graphMode: service.mode,
        sourceReason: reason
      })
    );
  }
  return jsonResponse(result.statusCode, ok(result.execution, { graphMode: service.mode, sourceReason: reason }));
}

app.http("joiner-validate", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "joiner/validate",
  handler: withErrorHandling(validateHandler)
});

app.http("joiner-preview", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "joiner/preview",
  handler: withErrorHandling(previewHandler)
});

app.http("joiner-create", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "joiner/create",
  handler: withErrorHandling(createHandler)
});

module.exports = {
  validateHandler,
  previewHandler,
  createHandler
};

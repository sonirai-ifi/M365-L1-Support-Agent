const { fail } = require("../models/apiResponse");
const { error } = require("../logging/logger");

function jsonResponse(status, body) {
  return {
    status,
    jsonBody: body,
    headers: {
      "Content-Type": "application/json"
    }
  };
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function withErrorHandling(handler) {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (err) {
      error("unhandled-error", {
        functionName: context.functionName,
        message: err.message
      });
      return jsonResponse(500, fail("internal_error", "Unexpected server error."));
    }
  };
}

module.exports = {
  jsonResponse,
  readJsonBody,
  withErrorHandling
};

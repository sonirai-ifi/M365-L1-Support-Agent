const { app } = require("@azure/functions");
const { ok } = require("../models/apiResponse");
const { jsonResponse, withErrorHandling } = require("../middleware/http");
const { config } = require("../config/env");

async function healthHandler() {
  return jsonResponse(
    200,
    ok({
      service: "joiner-backend",
      status: "healthy",
      dryRun: config.dryRun,
      writesEnabled: config.enableGraphWrites
    })
  );
}

app.http("health", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "health",
  handler: withErrorHandling(healthHandler)
});

module.exports = {
  healthHandler
};

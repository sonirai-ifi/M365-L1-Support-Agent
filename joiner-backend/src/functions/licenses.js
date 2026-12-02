const { app } = require("@azure/functions");
const { getGraphService } = require("../services/graphServiceFactory");
const { ok } = require("../models/apiResponse");
const { jsonResponse, withErrorHandling } = require("../middleware/http");

async function licensesHandler() {
  const { service, reason } = getGraphService();
  const licenses = await service.listLicenses();
  return jsonResponse(200, ok(licenses, { graphMode: service.mode, sourceReason: reason }));
}

app.http("licenses", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "licenses",
  handler: withErrorHandling(licensesHandler)
});

module.exports = {
  licensesHandler
};

const { app } = require("@azure/functions");
const { getGraphService } = require("../services/graphServiceFactory");
const { ok, fail } = require("../models/apiResponse");
const { jsonResponse, withErrorHandling } = require("../middleware/http");
const { createBaseAlias } = require("../services/emailService");

async function usersHandler() {
  const { service, reason } = getGraphService();
  const users = await service.listUsers();
  return jsonResponse(200, ok(users, { graphMode: service.mode, sourceReason: reason }));
}

async function checkEmailHandler(request) {
  const firstName = request.query.get("firstName");
  const lastName = request.query.get("lastName");
  if (!firstName || !lastName) {
    return jsonResponse(400, fail("validation_error", "firstName and lastName query parameters are required."));
  }
  const alias = createBaseAlias(firstName, lastName);
  const { service, reason } = getGraphService();
  const existing = await service.checkMailNickname(alias);
  return jsonResponse(
    200,
    ok(
      {
        proposedEmail: `${alias}@ifi.tech`,
        available: !existing
      },
      { graphMode: service.mode, sourceReason: reason }
    )
  );
}

app.http("users", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "users",
  handler: withErrorHandling(usersHandler)
});

app.http("users-check-email", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "users/check-email",
  handler: withErrorHandling(checkEmailHandler)
});

module.exports = {
  usersHandler,
  checkEmailHandler
};

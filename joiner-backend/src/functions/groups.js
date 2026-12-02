const { app } = require("@azure/functions");
const { getGraphService } = require("../services/graphServiceFactory");
const { ok } = require("../models/apiResponse");
const { jsonResponse, withErrorHandling } = require("../middleware/http");

function classify(group) {
  const isDynamic = Boolean(group.membershipRule);
  const isUnified = Array.isArray(group.groupTypes) && group.groupTypes.includes("Unified");
  const isDistributionList = group.mailEnabled && !group.securityEnabled && !isUnified;
  return {
    ...group,
    classification: {
      isDynamic,
      isUnified,
      isDistributionList,
      supportedForJoinerDirectMembership: !isDynamic && (group.securityEnabled || isUnified)
    }
  };
}

async function groupsHandler() {
  const { service, reason } = getGraphService();
  const groups = await service.listGroups();
  return jsonResponse(200, ok(groups.map(classify), { graphMode: service.mode, sourceReason: reason }));
}

app.http("groups", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "groups",
  handler: withErrorHandling(groupsHandler)
});

module.exports = {
  groupsHandler
};

const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function asBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  return String(value).toLowerCase() === "true";
}

function asArray(value) {
  if (!value) {
    return [];
  }
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 7071),
  dryRun: asBoolean(process.env.DRY_RUN, true),
  enableGraphWrites: asBoolean(process.env.ENABLE_GRAPH_WRITES, false),
  requireExecutionApproval: asBoolean(process.env.REQUIRE_EXECUTION_APPROVAL, true),
  graphMode: process.env.GRAPH_MODE || "auto",
  graphAuthMode: process.env.GRAPH_AUTH_MODE || "managed_identity",
  graphTenantId: process.env.GRAPH_TENANT_ID || "",
  graphClientId: process.env.GRAPH_CLIENT_ID || "",
  graphClientSecret: process.env.GRAPH_CLIENT_SECRET || "",
  graphScopes: asArray(process.env.GRAPH_SCOPES || "https://graph.microsoft.com/.default"),
  graphDeviceCodeTimeoutSeconds: Number(process.env.GRAPH_DEVICE_CODE_TIMEOUT_SECONDS || 120),
  licenseSkuMap: {
    E3: process.env.LICENSE_E3_SKU_ID || "",
    E5: process.env.LICENSE_E5_SKU_ID || ""
  },
  approvedGroupIds: asArray(process.env.APPROVED_GROUP_IDS || ""),
  sharePoint: {
    enabled: asBoolean(process.env.SHAREPOINT_REPORTING_ENABLED, false),
    siteId: process.env.SHAREPOINT_SITE_ID || "",
    driveId: process.env.SHAREPOINT_DRIVE_ID || "",
    folder: process.env.SHAREPOINT_REPORTS_FOLDER || ""
  }
};

function hasLiveGraphConfiguration() {
  if (config.graphAuthMode === "managed_identity") {
    return Boolean(process.env.IDENTITY_ENDPOINT || process.env.MSI_ENDPOINT || process.env.WEBSITE_INSTANCE_ID);
  }
  if (config.graphAuthMode === "client_secret") {
    return Boolean(config.graphTenantId && config.graphClientId && config.graphClientSecret);
  }
  if (config.graphAuthMode === "delegated_device_code") {
    return Boolean(config.graphTenantId && config.graphClientId);
  }
  return false;
}

module.exports = {
  config,
  hasLiveGraphConfiguration
};

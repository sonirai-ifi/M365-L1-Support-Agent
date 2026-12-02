const { ClientSecretCredential, ManagedIdentityCredential, DeviceCodeCredential } = require("@azure/identity");
const { config } = require("../config/env");

function createCredential() {
  if (config.graphAuthMode === "managed_identity") {
    return new ManagedIdentityCredential(config.graphClientId || undefined);
  }
  if (config.graphAuthMode === "client_secret") {
    return new ClientSecretCredential(config.graphTenantId, config.graphClientId, config.graphClientSecret);
  }
  if (config.graphAuthMode === "delegated_device_code") {
    return new DeviceCodeCredential({
      tenantId: config.graphTenantId,
      clientId: config.graphClientId,
      userPromptCallback: (info) => {
        console.log(info.message);
      }
    });
  }
  throw new Error(`Unsupported GRAPH_AUTH_MODE: ${config.graphAuthMode}`);
}

module.exports = {
  createCredential
};

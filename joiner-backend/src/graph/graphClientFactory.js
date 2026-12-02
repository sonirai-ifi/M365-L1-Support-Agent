const { Client } = require("@microsoft/microsoft-graph-client");
const { createCredential } = require("./auth");
const { config } = require("../config/env");
const { hasLiveGraphConfiguration } = require("../config/env");

async function getAccessToken() {
  const credential = createCredential();
  const tokenResult = await credential.getToken(config.graphScopes);
  if (!tokenResult?.token) {
    throw new Error("Unable to acquire Graph access token.");
  }
  return tokenResult.token;
}

function createGraphClient() {
  return Client.init({
    authProvider: async (done) => {
      try {
        const token = await getAccessToken();
        done(null, token);
      } catch (err) {
        done(err, null);
      }
    }
  });
}

function shouldUseLiveGraph() {
  if (config.graphMode === "live") {
    return true;
  }
  if (config.graphMode === "mock") {
    return false;
  }
  return hasLiveGraphConfiguration();
}

module.exports = {
  createGraphClient,
  shouldUseLiveGraph
};

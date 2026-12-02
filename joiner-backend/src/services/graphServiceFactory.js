const liveGraphService = require("./liveGraphService");
const mockGraphService = require("./mockGraphService");
const { shouldUseLiveGraph } = require("../graph/graphClientFactory");
const { config } = require("../config/env");

function getGraphService() {
  const live = shouldUseLiveGraph();
  return {
    service: live ? liveGraphService : mockGraphService,
    reason: live
      ? "live_graph_mode"
      : config.graphMode === "mock"
        ? "forced_mock_mode"
        : "live_graph_config_not_available"
  };
}

module.exports = {
  getGraphService
};

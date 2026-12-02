function buildEntry(level, message, metadata = {}) {
  return {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...metadata
  };
}

function info(message, metadata = {}) {
  console.log(JSON.stringify(buildEntry("Information", message, metadata)));
}

function warn(message, metadata = {}) {
  console.warn(JSON.stringify(buildEntry("Warning", message, metadata)));
}

function error(message, metadata = {}) {
  console.error(JSON.stringify(buildEntry("Error", message, metadata)));
}

module.exports = {
  info,
  warn,
  error
};

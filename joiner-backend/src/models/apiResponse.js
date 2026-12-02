function ok(data, meta = {}) {
  return {
    success: true,
    data,
    meta
  };
}

function fail(code, message, details = null) {
  return {
    success: false,
    error: {
      code,
      message,
      details
    }
  };
}

module.exports = {
  ok,
  fail
};

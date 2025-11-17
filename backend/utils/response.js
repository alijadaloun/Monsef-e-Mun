const sendSuccess = (res, status, message, data = null) => {
  return res.status(status).json({
    success: true,
    message,
    data
  });
};

const sendError = (res, status, message, data = null) => {
  return res.status(status).json({
    success: false,
    message,
    data
  });
};

const handleControllerError = (res, error, fallbackMessage = 'Unexpected error') => {
  const status = error && error.status ? error.status : 500;
  const message = error && error.message ? error.message : fallbackMessage;
  console.error(fallbackMessage, error);
  return sendError(res, status, message);
};

module.exports = {
  sendSuccess,
  sendError,
  handleControllerError
};


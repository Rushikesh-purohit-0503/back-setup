const { HTTP_STATUS, MESSAGES } = require('../config/constants');

class ErrorMiddleware {
  notFound(req, res, next) {
    const error = new Error(`Route not found - ${req.originalUrl}`);
    res.status(HTTP_STATUS.NOT_FOUND);
    next(error);
  }

  errorHandler(err, req, res, next) {
    const statusCode = res.statusCode === 200 ? HTTP_STATUS.INTERNAL_ERROR : res.statusCode;
    
    // Custom error messages
    let message = err.message;
    
    switch (err.message) {
      case 'USER_EXISTS':
        message = MESSAGES.ERROR.USER_EXISTS;
        res.status(HTTP_STATUS.CONFLICT);
        break;
      case 'INVALID_CREDENTIALS':
        message = MESSAGES.ERROR.INVALID_CREDENTIALS;
        res.status(HTTP_STATUS.UNAUTHORIZED);
        break;
      case 'USER_NOT_FOUND':
        message = MESSAGES.ERROR.USER_NOT_FOUND;
        res.status(HTTP_STATUS.NOT_FOUND);
        break;
      case 'INVALID_TOKEN':
        message = MESSAGES.ERROR.INVALID_TOKEN;
        res.status(HTTP_STATUS.UNAUTHORIZED);
        break;
      default:
        if (process.env.NODE_ENV === 'production') {
          message = MESSAGES.ERROR.SERVER_ERROR;
        }
    }

    const response = {
      success: false,
      message,
    };

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development') {
      response.stack = err.stack;
      response.error = err.message;
    }

    res.status(statusCode).json(response);
  }

  asyncHandler(fn) {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }
}

module.exports = new ErrorMiddleware();
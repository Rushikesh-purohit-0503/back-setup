module.exports = {
  ROLES: {
    VENDOR: 'vendor',
    USER: 'user'
  },
  
  AUTH_PROVIDERS: {
    LOCAL: 'local',
    GOOGLE: 'google',
    FACEBOOK: 'facebook'
  },
  
  TOKEN_TYPES: {
    ACCESS: 'access',
    REFRESH: 'refresh'
  },
  
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_ERROR: 500
  },
  
  MESSAGES: {
    SUCCESS: {
      LOGIN: 'Login successful',
      SIGNUP: 'Registration successful',
      LOGOUT: 'Logout successful',
      TOKEN_REFRESHED: 'Token refreshed successfully'
    },
    ERROR: {
      INVALID_CREDENTIALS: 'Invalid email or password',
      USER_EXISTS: 'User already exists with this email or phone',
      USER_NOT_FOUND: 'User not found',
      UNAUTHORIZED: 'Unauthorized access',
      INVALID_TOKEN: 'Invalid or expired token',
      SERVER_ERROR: 'Internal server error'
    }
  }
};
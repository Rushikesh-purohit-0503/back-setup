const TokenService = require('../../services/token.service');
const UserModel = require('../../models/user.model');
const ResponseUtil = require('../../utils/common');
const { ROLES } = require('../../config/constants');

class AuthMiddleware {
  async authenticate(req, res, next) {
    try {
      // Get token from header
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return ResponseUtil.unauthorized(res, 'No token provided');
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      // Verify token
      const decoded = TokenService.verifyAccessToken(token);

      // Get user from database
      const user = await UserModel.findById(decoded.userId);
      
      if (!user) {
        return ResponseUtil.unauthorized(res, 'User not found');
      }

      if (!user.is_active) {
        return ResponseUtil.forbidden(res, 'Account is deactivated');
      }

      // Attach user to request
      req.user = user;
      next();
    } catch (error) {
      return ResponseUtil.unauthorized(res, 'Invalid or expired token');
    }
  }

  authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
      if (!req.user) {
        return ResponseUtil.unauthorized(res, 'Authentication required');
      }

      if (!allowedRoles.includes(req.user.role)) {
        return ResponseUtil.forbidden(
          res, 
          `Access denied. Required roles: ${allowedRoles.join(', ')}`
        );
      }

      next();
    };
  }

  async optionalAuth(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const decoded = TokenService.verifyAccessToken(token);
        const user = await UserModel.findById(decoded.userId);
        
        if (user && user.is_active) {
          req.user = user;
        }
      }
    } catch (error) {
      // Ignore errors for optional auth
    }
    
    next();
  }

  isVendor(req, res, next) {
    return this.authorizeRoles(ROLES.VENDOR)(req, res, next);
  }

  isUser(req, res, next) {
    return this.authorizeRoles(ROLES.USER)(req, res, next);
  }
}

module.exports = new AuthMiddleware();
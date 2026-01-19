const AuthService = require('../../services/auth.serivce');
const ResponseUtil = require('../../utils/common');
const { MESSAGES } = require('../../config/constants');

class AuthController {
  async signup(req, res, next) {
    try {
      const result = await AuthService.registerUser(req.body);
      
      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      return ResponseUtil.created(res, {
        user: result.user,
        accessToken: result.accessToken
      }, MESSAGES.SUCCESS.SIGNUP);
    } catch (error) {
      next(error);
      console.log("Signup Error:", error);
    }
  }

  async login(req, res, next) {
    try {
      const result = await AuthService.loginUser(req.body);
      
      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      return ResponseUtil.success(res, {
        user: result.user,
        accessToken: result.accessToken
      }, MESSAGES.SUCCESS.LOGIN);
    } catch (error) {
      next(error);
        console.log("Login Error:", error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      // Get refresh token from cookie or body
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      
      if (!refreshToken) {
        return ResponseUtil.unauthorized(res, 'Refresh token required');
      }

      const result = await AuthService.refreshAccessToken(refreshToken);

      return ResponseUtil.success(res, {
        accessToken: result.accessToken
      }, MESSAGES.SUCCESS.TOKEN_REFRESHED);
    } catch (error) {
      next(error);
        console.log("Refresh Token Error:", error);
    }
  }

  async logout(req, res, next) {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      
      await AuthService.logout(refreshToken);
      
      // Clear refresh token cookie
      res.clearCookie('refreshToken');

      return ResponseUtil.success(res, null, MESSAGES.SUCCESS.LOGOUT);
    } catch (error) {
      next(error);
    }
  }

  async logoutAllDevices(req, res, next) {
    try {
      await AuthService.logoutAllDevices(req.user.id);
      
      // Clear refresh token cookie
      res.clearCookie('refreshToken');

      return ResponseUtil.success(res, null, 'Logged out from all devices');
    } catch (error) {
      next(error);
      console.log("Logout All Devices Error:", error);
    }
  }

  async getProfile(req, res, next) {
    try {
      return ResponseUtil.success(res, { user: req.user });
    } catch (error) {
      next(error);
      console.log("Get Profile Error:", error);
    }
  }

  // OAuth callbacks
  async handleOAuthCallback(req, res) {
    try {
      const { user, accessToken, refreshToken } = req.user;

      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000
      });

      // Redirect to frontend with access token
      const redirectUrl = `${process.env.CLIENT_URL}/auth/callback?token=${accessToken}`;
      res.redirect(redirectUrl);
    } catch (error) {
      res.redirect(`${process.env.CLIENT_URL}/auth/error`);
    }
  }
}

module.exports = new AuthController();
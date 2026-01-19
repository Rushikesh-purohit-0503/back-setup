const express = require('express');
const passport = require('passport');
const AuthController = require('../../controller/auth/authController');
const AuthMiddleware = require('../../middleware/Auth/auth');
const ErrorMiddleware = require('../../middleware/error');
const {
  validateSignup,
  validateLogin,
  validateRefreshToken,
  handleValidationErrors
} = require('../../validations/user/auth');

const router = express.Router();

// Local authentication routes
router.post(
  '/signup',
  validateSignup,
  handleValidationErrors,
  ErrorMiddleware.asyncHandler(AuthController.signup.bind(AuthController))
);

router.post(
  '/login',
  validateLogin,
  handleValidationErrors,
  ErrorMiddleware.asyncHandler(AuthController.login.bind(AuthController))
);

router.post(
  '/refresh-token',
  validateRefreshToken,
  handleValidationErrors,
  ErrorMiddleware.asyncHandler(AuthController.refreshToken.bind(AuthController))
);

router.post(
  '/logout',
  ErrorMiddleware.asyncHandler(AuthController.logout.bind(AuthController))
);

router.post(
  '/logout-all',
  ErrorMiddleware.asyncHandler(AuthMiddleware.authenticate.bind(AuthMiddleware)),
  ErrorMiddleware.asyncHandler(AuthController.logoutAllDevices.bind(AuthController))
);

// Protected route - Get current user profile
router.get(
  '/me',
  ErrorMiddleware.asyncHandler(AuthMiddleware.authenticate.bind(AuthMiddleware)),
  ErrorMiddleware.asyncHandler(AuthController.getProfile.bind(AuthController))
);

// Google OAuth routes
router.get(
  '/google',
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    session: false
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { 
    failureRedirect: `${process.env.CLIENT_URL}/auth/error`,
    session: false
  }),
  AuthController.handleOAuthCallback.bind(AuthController)
);

// Facebook OAuth routes
router.get(
  '/facebook',
  passport.authenticate('facebook', { 
    scope: ['email'],
    session: false
  })
);

router.get(
  '/facebook/callback',
  passport.authenticate('facebook', { 
    failureRedirect: `${process.env.CLIENT_URL}/auth/error`,
    session: false
  }),
  AuthController.handleOAuthCallback.bind(AuthController)
);

module.exports = router;
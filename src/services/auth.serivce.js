const UserModel = require('../models/user.model');
const TokenService = require('./token.service');
const { ROLES } = require('../config/constants');

class AuthService {
  async registerUser(userData) {
    const { email, phone, password, name, role, latitude, longitude, address } = userData;

    // Check if user exists
    if (email) {
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        throw new Error('USER_EXISTS');
      }
    }

    if (phone) {
      const existingUser = await UserModel.findByPhone(phone);
      if (existingUser) {
        throw new Error('USER_EXISTS');
      }
    }

    // Create user
    const user = await UserModel.create({
      email,
      phone,
      password,
      name,
      role: role || ROLES.USER,
      latitude,
      longitude,
      address
    });

    // Generate tokens
    const accessToken = TokenService.generateAccessToken(user);
    const refreshToken = TokenService.generateRefreshToken(user);
    
    await TokenService.saveRefreshToken(user.id, refreshToken);
    await UserModel.updateLastLogin(user.id);

    return {
      user,
      accessToken,
      refreshToken
    };
  }

  async loginUser(credentials) {
    const { email, phone, password } = credentials;

    // Find user
    let user;
    if (email) {
      user = await UserModel.findByEmail(email);
    } else if (phone) {
      user = await UserModel.findByPhone(phone);
    }
    if (!user) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Verify password
    if (!user?.passwordHash) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const isPasswordValid = await UserModel.verifyPassword(password, user?.passwordHash);
    if (!isPasswordValid) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Generate tokens
    const accessToken = TokenService.generateAccessToken(user);
    const refreshToken = TokenService.generateRefreshToken(user);
    
    await TokenService.saveRefreshToken(user.id, refreshToken);
    await UserModel.updateLastLogin(user.id);

    // Remove sensitive data
    delete user.password_hash;

    return {
      user,
      accessToken,
      refreshToken
    };
  }

  async handleOAuthLogin(provider, profile) {
    let user;

    // Check if user exists
    if (provider === 'google') {
      user = await UserModel.findByGoogleId(profile.id);
    } else if (provider === 'facebook') {
      user = await UserModel.findByFacebookId(profile.id);
    }

    // If user doesn't exist, create new user
    if (!user) {
      const email = profile.emails?.[0]?.value;
      const avatarUrl = profile.photos?.[0]?.value;

      user = await UserModel.create({
        email,
        name,
        role: ROLES.USER,
        googleId: provider === 'google' ? profile.id : null,
        facebookId: provider === 'facebook' ? profile.id : null,
        avatarUrl
      });
    }

    // Generate tokens
    const accessToken = TokenService.generateAccessToken(user);
    const refreshToken = TokenService.generateRefreshToken(user);
    
    await TokenService.saveRefreshToken(user.id, refreshToken);
    await UserModel.updateLastLogin(user.id);

    return {
      user,
      accessToken,
      refreshToken
    };
  }

  async refreshAccessToken(refreshToken) {
    // Verify refresh token
    const decoded = TokenService.verifyRefreshToken(refreshToken);
    
    // Check if token exists in database
    const tokenData = await TokenService.findRefreshToken(refreshToken);
    if (!tokenData) {
      throw new Error('INVALID_TOKEN');
    }

    // Get user
    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    // Generate new access token
    const newAccessToken = TokenService.generateAccessToken(user);

    return {
      accessToken: newAccessToken
    };
  }

  async logout(refreshToken) {
    if (refreshToken) {
      await TokenService.deleteRefreshToken(refreshToken);
    }
  }

  async logoutAllDevices(userId) {
    await TokenService.deleteAllUserRefreshTokens(userId);
  }
}

module.exports = new AuthService();
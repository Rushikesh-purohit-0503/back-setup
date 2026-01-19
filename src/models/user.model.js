const bcrypt = require('bcryptjs');

const prisma = require('../config/prisma').prisma;

class UserModel {

  async create(userData) {
    const {
      email,
      phone,
      password,
      name,
      role,
      googleId,
      facebookId,
      avatarUrl,
      latitude,
      longitude,
      address
    } = userData;

    const passwordHash = password
      ? await bcrypt.hash(password, 12)
      : null;

    return prisma.user.create({
      data: {
        email: email || null,
        phone: phone || null,
        passwordHash,
        name,
        role,
        googleId: googleId || null,
        facebookId: facebookId || null,
        avatarUrl: avatarUrl || null,
        latitude,
        longitude,
        address,
        emailVerified: !!googleId || !!facebookId,
        phoneVerified: !!phone
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        avatarUrl: true,
        isVerified: true,
        isActive: true,
        createdAt: true
      }
    });
  }

  async findById(id) {
    return prisma.user.findFirst({
      where: {
        id,
        isActive: true
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        avatarUrl: true,
        latitude: true,
        longitude: true,
        address: true,
        isOnline: true,
        businessName: true,
        businessCategory: true,
        isVerified: true,
        isActive: true,
        emailVerified: true,
        phoneVerified: true,
        createdAt: true,
        lastLogin: true
      }
    });
  }

  async findByEmail(email) {
    return prisma.user.findFirst({
      where: {
        email,
        isActive: true
      },
      select: {
        id: true,
        email: true,
        phone: true,
        passwordHash: true,
        name: true,
        role: true,
        avatarUrl: true,
        isVerified: true,
        isActive: true,
        emailVerified: true
      }
    });
  }

  async findByPhone(phone) {
    return prisma.user.findFirst({
      where: {
        phone,
        isActive: true
      },
      select: {
        id: true,
        email: true,
        phone: true,
        passwordHash: true,
        name: true,
        role: true,
        isVerified: true,
        isActive: true,
        phoneVerified: true
      }
    });
  }

  async findByGoogleId(googleId) {
    return prisma.user.findFirst({
      where: {
        googleId,
        isActive: true
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        googleId: true,
        avatarUrl: true,
        isVerified: true,
        isActive: true
      }
    });
  }

  async findByFacebookId(facebookId) {
    return prisma.user.findFirst({
      where: {
        facebookId,
        isActive: true
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        facebookId: true,
        avatarUrl: true,
        isVerified: true,
        isActive: true
      }
    });
  }

  async updateLastLogin(id) {
    return prisma.user.update({
      where: { id },
      data: {
        lastLogin: new Date()
      }
    });
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async updateLocation(id, { latitude, longitude, address }) {
    return prisma.user.update({
      where: { id },
      data: {
        latitude,
        longitude,
        address
      },
      select: {
        latitude: true,
        longitude: true,
        address: true
      }
    });
  }

  async toggleOnlineStatus(id, isOnline) {
    return prisma.user.updateMany({
      where: {
        id,
        role: 'vendor'
      },
      data: {
        isOnline
      }
    });
  }
}

module.exports = new UserModel();

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../prisma/client';
import { config } from '../config';
import { AppError, ConflictError, NotFoundError, UnauthorizedError } from '../utils/errors';
import { logger } from '../config/logger';

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  async register(input: RegisterInput): Promise<{ user: any; tokens: TokenPair }> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        password: hashedPassword,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        role: (input.role as any) || 'ATTENDEE',
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatar: true,
        isVerified: true,
        createdAt: true,
      },
    });

    if (input.role === 'ORGANIZER') {
      await prisma.organizer.create({
        data: {
          userId: user.id,
          companyName: `${user.firstName}'s Company`,
        },
      });
    }

    const tokens = await this.generateTokens(user.id, user.role);

    await this.createAuditLog(user.id, 'REGISTER', 'User', user.id);

    return { user, tokens };
  }

  async login(input: LoginInput): Promise<{ user: any; tokens: TokenPair }> {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const isValidPassword = await bcrypt.compare(input.password, user.password);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const tokens = await this.generateTokens(user.id, user.role);

    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatar: true,
        bio: true,
        isVerified: true,
        lastLogin: true,
        createdAt: true,
        organizer: {
          select: { id: true, companyName: true, logo: true, isVerified: true },
        },
      },
    });

    await this.createAuditLog(user.id, 'LOGIN', 'User', user.id);

    return { user: userData, tokens };
  }

  async refreshAccessToken(refreshToken: string): Promise<TokenPair> {
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked: true },
    });

    const tokens = await this.generateTokens(storedToken.user.id, storedToken.user.role);
    return tokens;
  }

  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { token: refreshToken, userId },
        data: { revoked: true },
      });
    } else {
      await prisma.refreshToken.updateMany({
        where: { userId, revoked: false },
        data: { revoked: true },
      });
    }

    await this.createAuditLog(userId, 'LOGOUT', 'User', userId);
  }

  async getProfile(userId: string): Promise<any> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatar: true,
        bio: true,
        gender: true,
        dateOfBirth: true,
        isVerified: true,
        lastLogin: true,
        createdAt: true,
        organizer: {
          select: { id: true, companyName: true, website: true, description: true, logo: true, isVerified: true },
        },
      },
    });

    if (!user) throw new NotFoundError('User');
    return user;
  }

  async updateProfile(userId: string, data: any): Promise<any> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName && { lastName: data.lastName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.bio !== undefined && { bio: data.bio }),
        ...(data.gender && { gender: data.gender }),
        ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
        ...(data.avatar && { avatar: data.avatar }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatar: true,
        bio: true,
        gender: true,
        dateOfBirth: true,
        isVerified: true,
      },
    });

    return user;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User');

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return; // Don't reveal if email exists
    }

    const resetToken = uuidv4();
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        metadata: {
          resetToken,
          resetExpires: resetExpires.toISOString(),
        },
      },
    });

    logger.info(`Password reset token for ${email}: ${resetToken}`);
    // In production, send email with reset link
    // await this.emailService.sendPasswordReset(email, resetToken);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const users = await prisma.user.findMany({
      where: {
        // metadata path - find users where metadata contains resetToken
        AND: [
          { isActive: true },
        ],
      },
    });

    const user = users.find((u: any) => u.metadata && (u.metadata as any).resetToken === token);
    if (!user) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    const metadata = user.metadata as any;
    if (new Date(metadata.resetExpires) < new Date()) {
      throw new AppError('Reset token has expired', 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        metadata: null,
      },
    });
  }

  private async generateTokens(userId: string, role: string): Promise<TokenPair> {
    const accessToken = jwt.sign(
      { userId, role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn as any }
    );

    const refreshTokenValue = uuidv4();
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(refreshTokenExpires.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId,
        token: refreshTokenValue,
        expiresAt: refreshTokenExpires,
      },
    });

    return {
      accessToken,
      refreshToken: refreshTokenValue,
    };
  }

  private async createAuditLog(userId: string, action: string, entity: string, entityId: string): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: { userId, action, entity, entityId },
      });
    } catch (error) {
      logger.error('Failed to create audit log:', error);
    }
  }
}

export const authService = new AuthService();

import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Response } from 'express';
import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { ACCESS_COOKIE, REFRESH_COOKIE } from './auth.constants';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  private isProd(): boolean {
    return this.config.get('NODE_ENV') === 'production';
  }

  setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    const accessSec = this.config.getOrThrow<number>('jwt.accessTtlSec');
    const refreshSec = this.config.getOrThrow<number>('jwt.refreshTtlSec');
    const accessMs = accessSec * 1000;
    const refreshMs = refreshSec * 1000;

    res.cookie(ACCESS_COOKIE, accessToken, {
      httpOnly: true,
      secure: this.isProd(),
      sameSite: 'lax',
      maxAge: accessMs,
      path: '/',
    });
    res.cookie(REFRESH_COOKIE, refreshToken, {
      httpOnly: true,
      secure: this.isProd(),
      sameSite: 'lax',
      maxAge: refreshMs,
      path: '/',
    });
  }

  clearAuthCookies(res: Response): void {
    res.clearCookie(ACCESS_COOKIE, { path: '/' });
    res.clearCookie(REFRESH_COOKIE, { path: '/' });
  }

  private signAccess(payload: JwtPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.config.getOrThrow<string>('jwt.accessSecret'),
      expiresIn: this.config.getOrThrow<number>('jwt.accessTtlSec'),
    });
  }

  private signRefresh(payload: { sub: string }): string {
    return this.jwtService.sign(payload, {
      secret: this.config.getOrThrow<string>('jwt.refreshSecret'),
      expiresIn: this.config.getOrThrow<number>('jwt.refreshTtlSec'),
    });
  }

  async register(
    email: string,
    password: string,
    name: string | undefined,
    res: Response,
  ) {
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const user = await this.usersService.create(email, password, name ?? '', Role.User);
    return this.issueTokens(user._id.toString(), user.email, user.role, res);
  }

  async login(email: string, password: string, res: Response) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.isBlocked) {
      throw new UnauthorizedException('Account disabled');
    }
    const ok = await this.usersService.validatePassword(password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issueTokens(user._id.toString(), user.email, user.role, res);
  }

  private async issueTokens(
    userId: string,
    email: string,
    role: Role,
    res: Response,
  ) {
    const payload: JwtPayload = { sub: userId, email, role };
    const accessToken = this.signAccess(payload);
    const refreshToken = this.signRefresh({ sub: userId });
    const refreshHash = await bcrypt.hash(refreshToken, 10);
    await this.usersService.setRefreshTokenHash(userId, refreshHash);
    this.setAuthCookies(res, accessToken, refreshToken);
    return {
      user: { id: userId, email, role },
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string | undefined, res: Response) {
    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }
    let sub: string;
    try {
      const decoded = this.jwtService.verify<{ sub: string }>(refreshToken, {
        secret: this.config.getOrThrow<string>('jwt.refreshSecret'),
      });
      sub = decoded.sub;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const user = await this.usersService.findById(sub);
    if (!user || user.isBlocked || !user.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const match = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!match) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const accessToken = this.signAccess({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });
    const newRefresh = this.signRefresh({ sub: user._id.toString() });
    const newHash = await bcrypt.hash(newRefresh, 10);
    await this.usersService.setRefreshTokenHash(user._id.toString(), newHash);
    this.setAuthCookies(res, accessToken, newRefresh);
    return { ok: true, accessToken, refreshToken: newRefresh };
  }

  async logout(userId: string | undefined, res: Response) {
    if (userId) {
      await this.usersService.setRefreshTokenHash(userId, null);
    }
    this.clearAuthCookies(res);
    return { ok: true };
  }

  /** One-time random refresh token (alternative to JWT refresh) — not used; kept for future. */
  static randomRefreshToken(): string {
    return crypto.randomBytes(48).toString('base64url');
  }
}

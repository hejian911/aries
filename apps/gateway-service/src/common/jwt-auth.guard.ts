import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const req = context.switchToHttp().getRequest();
    const token = this.extractToken(req);

    if (token) {
      try {
        const secret = process.env.ACCESS_TOKEN_SECRET || 'access_token_secret';
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
      } catch {
        if (!isPublic) {
          throw new UnauthorizedException('Invalid or expired access token');
        }
      }
    }

    if (isPublic) {
      return true;
    }

    if (!req.user) {
      throw new UnauthorizedException('Authentication required');
    }

    return true;
  }

  private extractToken(req: Record<string, any>): string | undefined {
    const url = req.originalUrl || req.url || req.path || '';
    const isSellerRoute = typeof url === 'string' && url.includes('seller');

    if (isSellerRoute && req.cookies?.['seller-access-token']) {
      return req.cookies['seller-access-token'];
    }
    if (!isSellerRoute && req.cookies?.['user-access-token']) {
      return req.cookies['user-access-token'];
    }

    if (req.cookies?.['seller-access-token']) {
      return req.cookies['seller-access-token'];
    }
    if (req.cookies?.['user-access-token']) {
      return req.cookies['user-access-token'];
    }
    if (req.cookies?.access_token) {
      return req.cookies.access_token;
    }
    const authHeader = req.headers?.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7);
    }
    return undefined;
  }
}


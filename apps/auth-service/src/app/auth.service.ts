import { Injectable } from '@nestjs/common';
import { Role } from '@aries/contracts';
import prisma from '@aries/database';
import redis from '@aries/redis';
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";
import { AuthError, ValidationError } from '@aries/error-handler';
import {
  checkOtpRestrictions,
  handleForgotPassword,
  sendOtp,
  trackOtpRequests,
  verifyOtp,
} from '../utils/auth.helper';
import { setCookies } from '../utils/cookies/setCookies';
import { ICookieResponse } from '../utils/interface/ICookieReponse';
import { IUserRegistration } from '../utils/interface/IUserRegistration';
import { ICreateShop } from '../utils/interface/ICreateShop';
import { ICreateStripeAccountLink } from '../utils/interface/ICreateStripeAccountLink';
import { stripe } from '../utils/stripe';




@Injectable()
export class AppService {
  handleData(payload: {
    body: unknown;
    query: unknown;
    cookies?: Record<string, string>;
  }) {
    return {
      message: 'Auth service is running! handle Data',
      received: payload,
    };
  }

  async sendOtpForUserRegistration(payload: IUserRegistration) {
    const { name, email } = (payload.body ?? payload) as {
      name: string;
      email: string;
    };

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      throw new ValidationError('User already exists with this email!');
    }
    await trackOtpRequests(email);
    await sendOtp(name, email, 'user-activation-mail');
    return {
      message: 'User registration handled successfully',
      received: payload,
    };
  }

  async createUser(payload: IUserRegistration) {
    const { email, otp, password, name } = (payload.body ?? payload) as {
      email: string;
      otp: string;
      password: string;
      name: string;
    };

    if (!email || !otp || !password || !name) {
      throw new ValidationError('Please provide all the required fields');
    }
    if (await redis.get(`otp_lock:${email}`)) {
      throw new ValidationError(
        'Account locked due to multiple failed attempts! Try again after 30 minutes',
      );
    }
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });
    if (existingUser) {
      throw new ValidationError('User already exists with this email!');
    }
    await verifyOtp(email, otp);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });
    return {
      message: 'New User have been created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async createSeller(payload: IUserRegistration) {
    const { email, otp, password, name, phone_number, country } =
      (payload.body ?? payload) as {
        email: string;
        otp: string;
        password: string;
        name: string;
        phone_number: string;
        country?: string;
      };

    if (!email || !otp || !password || !name || !phone_number) {
      throw new ValidationError('Please provide all the required fields');
    }
    if (await redis.get(`otp_lock:${email}`)) {
      throw new ValidationError(
        'Account locked due to multiple failed attempts! Try again after 30 minutes',
      );
    }

    const existingSeller = await prisma.seller.findUnique({
      where: {
        email,
      },
    });
    if (existingSeller) {
      throw new ValidationError('Seller already exists with this email!');
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        seller: true,
      },
    });

    if (existingUser?.seller) {
      throw new ValidationError('Seller already exists with this email!');
    }

    await verifyOtp(email, otp);
    const hashedPassword = await bcrypt.hash(password, 10);

    let user;
    let seller;

    if (existingUser) {
      user = await prisma.user.update({
        where: { id: existingUser.id },
        data: { role: Role.Seller.toUpperCase() as any },
      });

      seller = await prisma.seller.create({
        data: {
          name,
          email,
          phone_number,
          userId: existingUser.id,
        },
      });
    } else {
      const createdUser = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: Role.Seller.toUpperCase() as any,
          seller: {
            create: {
              name,
              email,
              phone_number,
            },
          },
        },
        include: {
          seller: true,
        },
      });
      user = createdUser;
      seller = createdUser.seller!;
    }

    return {
      message: 'Seller account created successfully',
      seller: {
        id: seller.id,
        name: seller.name,
        email: seller.email,
        phone_number: seller.phone_number,
        country: country || undefined,
      },
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async createShop(payload: ICreateShop) {
    const body = (payload.body ?? payload) as Record<string, any>;
    const {
      name,
      bio,
      category,
      address,
      opening_hours,
      website,
      socialLinks,
      avatar,
      coverBanner,
    } = body || {};

    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new ValidationError('Shop name is required!');
    }

    const sellerId = body?.sellerId || payload?.sellerId;
    const userId = body?.userId || payload?.userId || payload?.user?.id;
    const email = body?.email || payload?.user?.email;

    if (!sellerId && !userId && !email) {
      throw new ValidationError(
        'Seller identification (sellerId or authenticated user) is required to create a shop',
      );
    }

    let seller = null;
    if (sellerId) {
      seller = await prisma.seller.findUnique({
        where: { id: sellerId },
      });
    } else if (userId) {
      seller = await prisma.seller.findUnique({
        where: { userId },
      });
    } else if (email) {
      seller = await prisma.seller.findUnique({
        where: { email },
      });
    }

    if (!seller) {
      throw new ValidationError(
        'Seller account not found! Only registered sellers can create a shop.',
      );
    }

    const existingShop = await prisma.shop.findFirst({
      where: {
        sellerId: seller.id,
        name: name.trim(),
      },
    });

    if (existingShop) {
      throw new ValidationError(
        'A shop with this name already exists for your seller account!',
      );
    }

    const shop = await prisma.shop.create({
      data: {
        name: name.trim(),
        bio: bio ?? null,
        category: category ?? null,
        address: address ?? null,
        opening_hours: opening_hours ?? null,
        website: website ?? null,
        socialLinks: Array.isArray(socialLinks) ? socialLinks : [],
        ...(avatar ? { avatar } : {}),
        ...(coverBanner ? { coverBanner } : {}),
        sellerId: seller.id,
      },
      include: {
        seller: true,
      },
    });

    return {
      message: 'Shop created successfully',
      shop,
    };
  }

  async loginUser(payload: IUserRegistration) {
    const { email, password } = (payload.body ?? payload) as {
      email: string;
      password: string;
    };
    if (!email || !password) {
      throw new ValidationError('Please provide all the required fields');
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });
    if (!existingUser || !existingUser.password) {
      throw new AuthError('User does not exist with this email!');
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );
    if (!isPasswordValid) {
      throw new ValidationError('Invalid password');
    }

    await checkOtpRestrictions(email);
    await trackOtpRequests(email);
    await sendOtp(existingUser.name || 'User', email, 'login-verification-mail');
    await redis.set(`login_otp_pending:${email}`, 'true', 'EX', 60 * 5);
    await redis.set(`login_otp_role:${email}`, Role.User, 'EX', 60 * 5);

    return {
      message: 'OTP sent to your email. Please verify your login.',
      requiresOtp: true,
      email: existingUser.email,
    };
  }

  async loginSeller(payload: IUserRegistration) {
    const { email, password } = (payload.body ?? payload) as {
      email: string;
      password: string;
    };
    if (!email || !password) {
      throw new ValidationError('Please provide all the required fields');
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        seller: true,
      },
    });

    if (!existingUser || !existingUser.seller || !existingUser.password) {
      throw new AuthError('Seller does not exist with this email!');
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );
    if (!isPasswordValid) {
      throw new ValidationError('Invalid password');
    }

    await checkOtpRestrictions(email);
    await trackOtpRequests(email);
    await sendOtp(
      existingUser.seller.name || existingUser.name || 'Seller',
      email,
      'login-verification-mail',
    );
    await redis.set(`login_otp_pending:${email}`, 'true', 'EX', 60 * 5);
    await redis.set(`login_otp_role:${email}`, Role.Seller, 'EX', 60 * 5);

    return {
      message: 'OTP sent to your email. Please verify your login.',
      requiresOtp: true,
      email: existingUser.email,
    };
  }

  async verifyLoginOtp(payload: IUserRegistration, res?: ICookieResponse) {
    const { email, otp } = (payload?.body ?? payload ?? {}) as {
      email?: string;
      otp?: string;
      role?: string;
    };

    if (!email || !otp) {
      throw new ValidationError('Please provide all the required fields');
    }

    if (await redis.get(`otp_lock:${email}`)) {
      throw new ValidationError(
        'Account locked due to multiple failed attempts! Try again after 30 minutes',
      );
    }

    const isLoginPending = await redis.get(`login_otp_pending:${email}`);
    if (!isLoginPending) {
      throw new AuthError('Login session expired. Please login again.');
    }

    const pendingRole = await redis.get(`login_otp_role:${email}`);

    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: {
        seller: true,
      },
    });
    if (!existingUser) {
      throw new AuthError('User does not exist with this email!');
    }

    await verifyOtp(email, otp);
    await redis.del(`login_otp_pending:${email}`);
    await redis.del(`login_otp_role:${email}`);

    const payloadRole =
      (payload?.body as { role?: string } | undefined)?.role ||
      (payload as { role?: string } | undefined)?.role;

    let role: Role | string = Role.User;
    if (payloadRole && typeof payloadRole === 'string') {
      role = payloadRole.toLowerCase();
    } else if (pendingRole && typeof pendingRole === 'string') {
      role = pendingRole.toLowerCase();
    } else if (isLoginPending && isLoginPending !== 'true') {
      role = isLoginPending.toLowerCase();
    } else if (existingUser.role) {
      role = existingUser.role.toLowerCase();
    } else if (existingUser.seller) {
      role = Role.Seller;
    }

    if (role === Role.Seller && !existingUser.seller && existingUser.role?.toLowerCase() !== Role.Seller) {
      throw new AuthError('Seller does not exist with this email!');
    }

    const sellerId =
      role === Role.Seller ? existingUser.seller?.id : undefined;

    const tokenPayload = {
      id: existingUser.id,
      role,
      ...(sellerId ? { sellerId } : {}),
    };

    const accessToken = jwt.sign(
      tokenPayload,
      (process.env.ACCESS_TOKEN_SECRET as string) || 'access_token_secret',
      {
        expiresIn: '15m',
      },
    );

    const refreshToken = jwt.sign(
      tokenPayload,
      (process.env.REFRESH_TOKEN_SECRET as string) || 'refresh_token_secret',
      {
        expiresIn: '7d',
      },
    );

    const isSeller = role === Role.Seller;
    const accessCookieName = isSeller
      ? 'seller-access-token'
      : 'user-access-token';
    const refreshCookieName = isSeller
      ? 'seller-refresh-token'
      : 'user-refresh-token';

    const responseObj = res ?? payload.res;
    if (responseObj && typeof responseObj.cookie === 'function') {
      setCookies(responseObj, refreshCookieName, refreshToken);
      setCookies(responseObj, 'refresh_token', refreshToken);
      setCookies(responseObj, accessCookieName, accessToken);
      setCookies(responseObj, 'access_token', accessToken);
    }

    return {
      message: `${role === Role.Seller ? 'Seller' : 'User'} logged in successfully`,
      accessToken,
      refreshToken,
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        ...(existingUser.role ? { role: existingUser.role } : {}),
      },
      ...(role === Role.Seller && existingUser.seller
        ? { seller: existingUser.seller }
        : {}),
    };
  }

  async userForgotPassword(payload: IUserRegistration) {
    return await handleForgotPassword(payload, Role.User);
  }

  async resetUserPassword(payload: IUserRegistration) {
    const { email, otp, newPassword } = (payload?.body ?? payload ?? {}) as {
      email?: string;
      otp?: string;
      newPassword?: string;
    };

    if (!email || !otp || !newPassword) {
      throw new ValidationError('Please provide all the required fields');
    }

    if (await redis.get(`otp_lock:${email}`)) {
      throw new ValidationError(
        'Account locked due to multiple failed attempts! Try again after 30 minutes',
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (!existingUser) {
      throw new ValidationError('User not found!');
    }

    await verifyOtp(email, otp);

    if (existingUser.password) {
      const isSamePassword = await bcrypt.compare(
        newPassword,
        existingUser.password,
      );
      if (isSamePassword) {
        throw new ValidationError(
          'New password cannot be the same as the old password!',
        );
      }
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    return {
      message: 'Password reset successfully!',
    };
  }

  async refreshToken(payload: IUserRegistration, res?: ICookieResponse) {
    const bodyToken = (payload?.body as { refreshToken?: string } | undefined)
      ?.refreshToken;
    const bodyRole = (payload?.body as { role?: string } | undefined)?.role;
    const preferSeller =
      bodyRole && bodyRole.toLowerCase() === Role.Seller.toLowerCase();

    const token =
      bodyToken ||
      (preferSeller
        ? payload?.cookies?.['seller-refresh-token'] ||
          payload?.cookies?.['user-refresh-token']
        : payload?.cookies?.['user-refresh-token'] ||
          payload?.cookies?.['seller-refresh-token']) ||
      payload?.cookies?.refresh_token;

    if (!token) {
      throw new AuthError('Unauthorized! Refresh token is required.');
    }

    let decoded: any;
    try {
      const secret =
        (process.env.REFRESH_TOKEN_SECRET as string) || 'refresh_token_secret';
      const verified = jwt.verify(token, secret);
      if (typeof verified === 'string' || !verified?.id) {
        throw new AuthError('Forbidden! Invalid refresh token.');
      }
      decoded = verified;
    } catch (error) {
      if (error instanceof AuthError) {
        throw error;
      }
      throw new AuthError('Forbidden! Invalid or expired refresh token.');
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        seller: true,
      },
    });

    if (!existingUser) {
      throw new AuthError('Forbidden! User not found.');
    }

    const role = (
      decoded.role ||
      (existingUser.role
        ? existingUser.role.toLowerCase()
        : existingUser.seller
          ? Role.Seller
          : Role.User)
    ).toLowerCase();

    const sellerId =
      decoded.sellerId ||
      (role === Role.Seller ? existingUser.seller?.id : undefined);

    if (role === Role.Seller && !existingUser.seller && existingUser.role?.toLowerCase() !== Role.Seller) {
      throw new AuthError('Forbidden! Seller account not found.');
    }

    const tokenPayload = {
      ...decoded,
      id: existingUser.id,
      role,
      ...(sellerId ? { sellerId } : {}),
    };
    delete (tokenPayload as any).iat;
    delete (tokenPayload as any).exp;
    delete (tokenPayload as any).nbf;

    const accessToken = jwt.sign(
      tokenPayload,
      (process.env.ACCESS_TOKEN_SECRET as string) || 'access_token_secret',
      {
        expiresIn: '15m',
      },
    );

    const refreshToken = jwt.sign(
      tokenPayload,
      (process.env.REFRESH_TOKEN_SECRET as string) || 'refresh_token_secret',
      {
        expiresIn: '7d',
      },
    );

    const isSeller = role === Role.Seller;
    const accessCookieName = isSeller
      ? 'seller-access-token'
      : 'user-access-token';
    const refreshCookieName = isSeller
      ? 'seller-refresh-token'
      : 'user-refresh-token';

    const responseObj = res ?? payload?.res;
    if (responseObj && typeof responseObj.cookie === 'function') {
      setCookies(responseObj, accessCookieName, accessToken);
      setCookies(responseObj, 'access_token', accessToken);
      setCookies(responseObj, refreshCookieName, refreshToken);
      setCookies(responseObj, 'refresh_token', refreshToken);
    }

    return {
      message: 'Access token refreshed successfully',
      accessToken,
      refreshToken,
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        ...(existingUser.role ? { role: existingUser.role } : {}),
      },
      ...(role === Role.Seller && (existingUser.seller || sellerId)
        ? { seller: existingUser.seller }
        : {}),
    };
  }

  async getCurrentUser(payload: {
    user?: { id?: string };
    userId?: string;
    cookies?: Record<string, string>;
    token?: string;
  }) {
    let userId = payload?.user?.id || payload?.userId;

    if (!userId) {
      const token =
        payload?.cookies?.['user-access-token'] ||
        payload?.cookies?.access_token ||
        payload?.cookies?.['seller-access-token'] ||
        payload?.token;

      if (!token) {
        throw new AuthError('Unauthorized! Access token is required.');
      }

      try {
        const secret =
          (process.env.ACCESS_TOKEN_SECRET as string) || 'access_token_secret';
        const verified = jwt.verify(token, secret);
        if (typeof verified === 'string' || !verified?.id) {
          throw new AuthError('Forbidden! Invalid access token.');
        }
        userId = verified.id;
      } catch (error) {
        if (error instanceof AuthError) {
          throw error;
        }
        throw new AuthError('Forbidden! Invalid or expired access token.');
      }
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new AuthError('User not found!');
    }

    return {
      message: 'Current user fetched successfully',
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        avatar: existingUser.avatar,
        following: existingUser.following,
        createdAt: existingUser.createdAt,
        updatedAt: existingUser.updatedAt,
      },
    };
  }

  async getCurrentSeller(payload: {
    user?: { id?: string };
    userId?: string;
    sellerId?: string;
    cookies?: Record<string, string>;
    token?: string;
  }) {
    let userId = payload?.user?.id || payload?.userId;
    const sellerId = payload?.sellerId;

    if (sellerId) {
      const seller = await prisma.seller.findUnique({
        where: { id: sellerId },
        include: {
          shop: true,
        },
      });

      if (!seller) {
        throw new AuthError('Seller not found!');
      }

      return {
        message: 'Current seller fetched successfully',
        seller,
      };
    }

    if (!userId) {
      const token =
        payload?.cookies?.['seller-access-token'] ||
        payload?.cookies?.access_token ||
        payload?.cookies?.['user-access-token'] ||
        payload?.token;

      if (!token) {
        throw new AuthError('Unauthorized! Access token is required.');
      }

      try {
        const secret =
          (process.env.ACCESS_TOKEN_SECRET as string) || 'access_token_secret';
        const verified = jwt.verify(token, secret);
        if (typeof verified === 'string' || !verified?.id) {
          throw new AuthError('Forbidden! Invalid access token.');
        }
        userId = verified.id;
      } catch (error) {
        if (error instanceof AuthError) {
          throw error;
        }
        throw new AuthError('Forbidden! Invalid or expired access token.');
      }
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        seller: {
          include: {
            shop: true,
          },
        },
      },
    });

    if (!existingUser) {
      throw new AuthError('User not found!');
    }

    if (!existingUser.seller) {
      throw new AuthError('Seller account not found!');
    }

    return {
      message: 'Current seller fetched successfully',
      seller: existingUser.seller,
    };
  }


  async createStripeConnectAccountLink(payload: ICreateStripeAccountLink) {
    const body = (payload?.body ?? payload ?? {}) as Record<string, any>;
    const sellerId = body?.sellerId || payload?.sellerId;
    const userId = body?.userId || payload?.userId || payload?.user?.id;
    const email = body?.email || payload?.email || payload?.user?.email;
    const refreshUrl = body?.refreshUrl || payload?.refreshUrl;
    const returnUrl = body?.returnUrl || payload?.returnUrl;
    const country = body?.country || payload?.country;

    if (!sellerId && !userId && !email) {
      throw new ValidationError(
        'Seller identification (sellerId, userId, or email) is required to create a Stripe Connect account link',
      );
    }

    let seller = null;
    if (sellerId) {
      seller = await prisma.seller.findUnique({
        where: { id: sellerId },
      });
    } else if (userId) {
      seller = await prisma.seller.findUnique({
        where: { userId },
      });
    } else if (email) {
      seller = await prisma.seller.findUnique({
        where: { email },
      });
    }

    if (!seller) {
      throw new ValidationError(
        'Seller account not found! Only registered sellers can connect a Stripe account.',
      );
    }

    let stripeAccountId = seller.stripeId;

    try {
      if (!stripeAccountId) {
        const accountParams: any = {
          type: 'express',
          email: seller.email,
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true },
          },
          metadata: {
            sellerId: seller.id,
            userId: seller.userId,
          },
        };

        if (country) {
          accountParams.country = country;
        }

        const account = await stripe.accounts.create(accountParams);
        stripeAccountId = account.id;

        await prisma.seller.update({
          where: { id: seller.id },
          data: { stripeId: stripeAccountId },
        });
      }

      const defaultRefreshUrl =
        process.env.STRIPE_REFRESH_URL ||
        `${process.env.FRONTEND_URL || 'http://localhost:4200'}/signup?step=3`;
      const defaultReturnUrl =
        process.env.STRIPE_RETURN_URL ||
        `${process.env.FRONTEND_URL || 'http://localhost:4200'}/dashboard`;

      const accountLink = await stripe.accountLinks.create({
        account: stripeAccountId,
        refresh_url: refreshUrl || defaultRefreshUrl,
        return_url: returnUrl || defaultReturnUrl,
        type: 'account_onboarding',
      });

      return {
        message: 'Stripe connect account link created successfully',
        url: accountLink.url,
        stripeAccountId,
        expiresAt: accountLink.expires_at,
      };
    } catch (error: any) {
      if (error instanceof ValidationError || error instanceof AuthError) {
        throw error;
      }
      throw new ValidationError(
        error?.message || 'Failed to create Stripe Connect account link',
      );
    }
  }
}

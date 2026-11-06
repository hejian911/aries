import { Injectable } from '@nestjs/common';
import prisma from '@aries/database';
import redis from '@aries/redis';
import bcrypt from 'bcrypt';
import { AuthError, ValidationError } from '@aries/error-handler';
import {
  sendOtp,
  trackOtpRequests,
  verifyOtp,
} from '../utils/auth.helper';

export interface IUserRegistration {
  body?: {
    name?: string;
    email?: string;
    password?: string;
    otp?: string;
    [key: string]: unknown;
  };
  query?: unknown;
  cookies?: Record<string, string>;
  [key: string]: unknown;
}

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

    const existingUser = await prisma.users.findUnique({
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
    const existingUser = await prisma.users.findUnique({
      where: {
        email,
      },
    });
    if (existingUser) {
      throw new ValidationError('User already exists with this email!');
    }
    await verifyOtp(email, otp);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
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

  async loginUser(payload: IUserRegistration) {
    const { email, otp, password } = (payload.body ?? payload) as {
      email: string;
      otp: string;
      password: string;
    }
    if (!email || !password) throw new ValidationError('Please provide all the required fields');

    const existingUser = await prisma.users.findUnique({
      where: {
        email,
      },
    });
    if (!existingUser || !existingUser.password) {
      throw new AuthError('User does not exist with this email!');
    }
    await verifyOtp(email, otp);
    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );
    if (!isPasswordValid) {
      throw new ValidationError('Invalid password');
    }

    return {
      message: 'User logged in successfully',
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
      },
    };



  }

}

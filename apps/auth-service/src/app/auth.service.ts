import { Injectable } from '@nestjs/common';
import prisma from '@aries/database';
import { ValidationError } from '@aries/error-handler';
import {
  checkOtpRestrictions,
  sendOtp,
  trackOtpRequests,
} from '../utils/auth.helper';

export interface IUserRegistration {
  body?: {
    name?: string;
    email?: string;
    password?: string;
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

  async userRegistration(payload: IUserRegistration) {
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
    await checkOtpRestrictions(email);
    await trackOtpRequests(email);
    await sendOtp(name, email, 'user-activation-mail');
    return {
      message: 'User registration handled successfully',
      received: payload,
    };
  }
}

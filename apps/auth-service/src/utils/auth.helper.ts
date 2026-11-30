import { ValidationError } from '@aries/error-handler';
import { Role } from '@aries/contracts';
import prisma from '@aries/database';
import redis from '@aries/redis';
import crypto from 'crypto';
import { sendEmail } from './sendMail';
import { IUserRegistration } from './interface/IUserRegistration';

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const validationRegistrationData = (
  data: any,
  userType: Role | 'user' | 'seller',
) => {
  const { name, email, password, phone_number, country } = data || {};
  if (
    !name ||
    !email ||
    !password ||
    (userType === Role.Seller && (!phone_number || !country))
  )
    throw new ValidationError(
      `Missing required fields for user type: ${userType}`,
    );
  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email!');
  }
};

export const generateAuthCode = () => {
  return crypto.randomInt(100000, 999999).toString();
};

export const checkOtpRestrictions = async (email: string) => {
  if (await redis.get(`otp_lock:${email}`)) {
    throw new ValidationError(
      'Account locked due to multiple failed attempts! Try again after 30 minutes',
    );
  }
  if (await redis.get(`otp_spam_lock:${email}`)) {
    throw new ValidationError(
      'Too many OTP requests! Please wait 1 hour before requesting again.',
    );
  }
  if (await redis.get(`otp_cooldown:${email}`)) {
    throw new ValidationError(
      'Please wait 1 minute before requesting a new OTP!',
    );
  }
};

export const trackOtpRequests = async (email: string) => {
  const otpRequestKey = `otp_request_count:${email}`;
  const otpRequestCount = parseInt((await redis.get(otpRequestKey)) || '0');

  if (otpRequestCount >= 2) {
    await redis.set(`otp_spam_lock:${email}`, 'locked', 'EX', 60 * 60);
    throw new ValidationError(
      'Too many OTP requests! Please wait 1 hour before requesting again.',
    );
  }
  await redis.set(otpRequestKey, otpRequestCount + 1, 'EX', 3600);
};

export const sendOtp = async (
  name: string,
  email: string,
  template: string,
) => {
  const otp = generateAuthCode();
  await sendEmail(email, 'Verify your email', template, { name, otp });
  await redis.set(`otp:${email}`, otp, 'EX', 60 * 5);
  await redis.set(`otp_cooldown:${email}`, 'true', 'EX', 60);
};

export const verifyOtp = async (email: string, otp: string) => {
  const storedOtp = await redis.get(`otp:${email}`);
  if (!storedOtp) {
    throw new ValidationError('OTP has expired!');
  }
  const failedAttemptsKey = `otp_attempts:${email}`;
  const failedAttempts = parseInt((await redis.get(failedAttemptsKey)) || '0');

  if (storedOtp !== otp) {
    if (failedAttempts >= 2) {
      await redis.set(`otp_lock:${email}`, 'locked', 'EX', 1800);
      await redis.del(`otp:${email}`, failedAttemptsKey);
      throw new ValidationError(
        'Account locked due to multiple failed attempts! Try again after 30 minutes',
      );
    }
    await redis.set(failedAttemptsKey, failedAttempts + 1, 'EX', 300);
    throw new ValidationError(
      `Invalid OTP! ${2 - failedAttempts} attempts left.`,
    );
  }
  await redis.del(
    `otp:${email}`,
    failedAttemptsKey,
    `otp_cooldown:${email}`,
    `otp_request_count:${email}`,
  );
  return true;
};

export const handleForgotPassword = async (
  payload: IUserRegistration,
  userType: Role | 'user' | 'seller' = Role.User,
) => {
  const { email } = (payload?.body ?? payload ?? {}) as { email?: string };

  if (!email) {
    throw new ValidationError('Email is required!');
  }

  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email!');
  }

  const user =
    userType === Role.User
      ? await prisma.user.findUnique({ where: { email } })
      : await prisma.seller.findUnique({ where: { email } });

  if (!user) {
    throw new ValidationError(`${userType} not found!`);
  }

  await checkOtpRestrictions(email);
  await trackOtpRequests(email);
  await sendOtp(user.name || 'User', email, 'forgot-password-user-mail');

  return {
    message: 'OTP sent to your email. Please verify your account.',
  };
};




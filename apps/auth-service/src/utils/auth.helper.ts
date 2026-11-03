import { ValidationError } from '@aries/error-handler';
import redis from '@aries/redis';
import crypto from 'crypto';

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const validationRegistrationData = (
  data: any,
  userType: 'user' | 'seller',
) => {
  const { name, email, password, phone_number, country } = data || {};
  if (
    !name ||
    !email ||
    !password ||
    (userType === 'seller' && (!phone_number || !country))
  )
    throw new ValidationError(
      `Missing required fields for user type: ${userType}`,
    );
  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email!');
  }
};

export const generateAuthCode = () => {
  return crypto.randomInt(10000, 99999).toString();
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

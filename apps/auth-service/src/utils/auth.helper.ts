import { ValidationError } from '@aries/error-handler';
import redis from '@aries/redis';
import crypto from 'crypto';
import { sendEmail } from './sendMail';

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


export const sendOtp = async (name: string, email: string, template: string) => {
  const otp = generateAuthCode();
  await sendEmail(email, "Verify your email", template, { name, otp });
  await redis.set(`otp:${email}`, otp, 'EX', 60 * 5);
  await redis.set(`otp_cooldown:${email}`, "true", "EX", 60);
}

export const verifyOtp = async (email: string, otp: string) => {
  const storedOtp = await redis.get(`otp:${email}`);
  if (!storedOtp) {
    throw new ValidationError('OTP has expired!');
  }
  if (storedOtp !== otp) {
    throw new ValidationError('Invalid OTP!');
  }
  await redis.del(`otp:${email}`);
  return true;
}
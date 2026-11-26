import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterUserDto {
  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
  })
  name!: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'hejian911@gmail.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Password for the user account',
    example: 'StrongPassword123!',
  })
  password!: string;

  @ApiPropertyOptional({
    description: 'Phone number (required for sellers)',
    example: '+1234567890',
  })
  phone_number?: string;

  @ApiPropertyOptional({
    description: 'Country of residence (required for sellers)',
    example: 'Australia',
  })
  country?: string;
}

export class CreateUserDto {
  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
  })
  name!: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'hejian911@gmail.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Password for the user account',
    example: 'StrongPassword123!',
  })
  password!: string;

  @ApiProperty({
    description: '6-digit OTP code sent to the user email',
    example: '123456',
  })
  otp!: string;
}

export class CreateSellerDto {
  @ApiProperty({
    description: 'Full name of the seller',
    example: 'John Doe',
  })
  name!: string;

  @ApiProperty({
    description: 'Email address of the seller',
    example: 'hejian911@gmail.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Password for the seller account',
    example: 'StrongPassword123!',
  })
  password!: string;

  @ApiProperty({
    description: 'Phone number for the seller',
    example: '+61412345678',
  })
  phone_number!: string;

  @ApiPropertyOptional({
    description: 'Country of residence',
    example: 'Australia',
  })
  country?: string;

  @ApiProperty({
    description: '6-digit OTP code sent to the seller email',
    example: '123456',
  })
  otp!: string;
}

export class LoginUserDto {
  @ApiProperty({
    description: 'Email address of the user',
    example: 'hejian911@gmail.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Password for the user account',
    example: 'StrongPassword123!',
  })
  password!: string;
}

export class LoginSellerDto {
  @ApiProperty({
    description: 'Email address of the seller',
    example: 'seller@company.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Password for the seller account',
    example: 'StrongPassword123!',
  })
  password!: string;
}

export class VerifyLoginOtpDto {
  @ApiProperty({
    description: 'Email address of the user',
    example: 'hejian911@gmail.com',
  })
  email!: string;

  @ApiProperty({
    description: '6-digit OTP code sent to the user email',
    example: '123456',
  })
  otp!: string;

  @ApiPropertyOptional({
    description: 'Role of the account logging in',
    example: 'seller',
  })
  role?: string;
}

export class ForgotPasswordDto {
  @ApiProperty({
    description: 'Email address of the user',
    example: 'hejian911@gmail.com',
  })
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Email address of the user',
    example: 'hejian911@gmail.com',
  })
  email!: string;

  @ApiProperty({
    description: '6-digit OTP code sent to the user email',
    example: '123456',
  })
  otp!: string;

  @ApiProperty({
    description: 'New password for the user account',
    example: 'NewStrongPassword123!',
  })
  newPassword!: string;
}

export class RefreshTokenDto {
  @ApiPropertyOptional({
    description:
      'Refresh token (optional when provided via the refresh_token HTTP-only cookie)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken?: string;
}

export class CreateShopDto {
  @ApiProperty({
    description: 'Name of the shop',
    example: 'Aries Official Store',
  })
  name!: string;

  @ApiPropertyOptional({
    description: 'Bio or description of the shop',
    example: 'The best products in town',
  })
  bio?: string;

  @ApiPropertyOptional({
    description: 'Category of the shop',
    example: 'Electronics',
  })
  category?: string;

  @ApiPropertyOptional({
    description: 'Physical address of the shop',
    example: '123 Market St, Sydney NSW 2000',
  })
  address?: string;

  @ApiPropertyOptional({
    description: 'Opening hours of the shop',
    example: 'Mon-Fri 9:00 AM - 5:00 PM',
  })
  opening_hours?: string;

  @ApiPropertyOptional({
    description: 'Website URL of the shop',
    example: 'https://aries.example.com',
  })
  website?: string;

  @ApiPropertyOptional({
    description: 'Social media links',
    example: [{ platform: 'instagram', url: 'https://instagram.com/aries' }],
  })
  socialLinks?: any[];

  @ApiPropertyOptional({
    description:
      'Specific seller ID (optional if user is authenticated as seller)',
    example: '663e1a2b3c4d5e6f7a8b9c0d',
  })
  sellerId?: string;
}

export class CreateStripeConnectAccountLinkDto {
  @ApiPropertyOptional({
    description:
      'Seller ID to link (optional if authenticated or if email/userId is provided)',
    example: '663e1a2b3c4d5e6f7a8b9c0d',
  })
  sellerId?: string;

  @ApiPropertyOptional({
    description: 'User ID associated with the seller',
    example: '663e1a2b3c4d5e6f7a8b9c0e',
  })
  userId?: string;

  @ApiPropertyOptional({
    description: 'Email address of the seller',
    example: 'seller@example.com',
  })
  email?: string;

  @ApiPropertyOptional({
    description: 'Country of the seller (ISO two-letter code, e.g. AU or US)',
    example: 'AU',
  })
  country?: string;

  @ApiPropertyOptional({
    description:
      'URL where Stripe redirects the seller if the link expires or onboarding needs to be refreshed',
    example: 'http://localhost:4200/signup?step=3',
  })
  refreshUrl?: string;

  @ApiPropertyOptional({
    description:
      'URL where Stripe redirects the seller after completing onboarding flow',
    example: 'http://localhost:4200/dashboard',
  })
  returnUrl?: string;
}

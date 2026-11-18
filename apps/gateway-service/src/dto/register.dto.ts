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

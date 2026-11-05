import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterUserDto {
  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
  })
  name!: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'john.doe@example.com',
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


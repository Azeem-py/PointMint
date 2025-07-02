import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStaffDto {
  @ApiProperty({
    description: 'The name of the staff member',
    example: 'John Doe',
    minLength: 1,
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'The email address of the staff member',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'The password for the staff member account',
    example: 'securePassword123',
    minLength: 6,
  })
  @IsString()
  password: string;
}

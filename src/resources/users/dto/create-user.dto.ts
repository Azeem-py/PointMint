import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../../common/role.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBusinessUserDto {
  @ApiProperty({
    example: 'Demo Hub plc',
    description: 'The name of your business',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Email address of the user',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'password123',
    description: 'Password for the user',
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({
    example: 'password123',
    description: 'Password confirmation',
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  confirm_password: string;

  @ApiProperty({
    enum: UserRole,
    required: false,
    description: 'Role of the user',
  })
  @IsEnum(UserRole)
  @IsOptional()
  role: UserRole;
}

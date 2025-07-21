import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsOptional,
  IsEnum,
  IsDateString,
} from 'class-validator';
import { CodeType } from '../enum/code-type.enum';

export class CreateCodeDto {
  @ApiProperty({
    description: 'ID of the campaign this code belongs to',
    example: 'c1a2b3c4-d5e6-7890-abcd-1234567890ef',
  })
  @IsString()
  campaignId: string;

  @ApiProperty({
    description: 'ID of the reward associated with this code (optional)',
    example: 'r1a2b3c4-d5e6-7890-abcd-1234567890ef',
    required: false,
  })
  @IsString()
  @IsOptional()
  rewardId?: string;

  @ApiProperty({
    description: 'Number of points this code is worth (optional)',
    example: 10,
    required: false,
  })
  @IsInt()
  @IsOptional()
  points?: number;

  @ApiProperty({
    description: 'Maximum number of times this code can be used',
    example: 5,
  })
  @IsInt()
  maxUsage: number;

  @ApiProperty({
    description: 'Type of the code (e.g., EARN, REDEEM)',
    enum: CodeType,
    example: CodeType.EARN,
  })
  @IsEnum(CodeType)
  type: CodeType;

  @ApiProperty({
    description: 'Expiration date and time for the code (ISO 8601 format)',
    example: '2024-12-31T23:59:59.000Z',
  })
  @IsDateString()
  expires: Date;
}

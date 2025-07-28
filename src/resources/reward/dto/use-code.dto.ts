import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsOptional,
  IsEnum,
  IsDateString,
} from 'class-validator';
import { CodeType } from '../enum/code-type.enum';

export class UseCodeDto {
  @ApiProperty({
    description: 'ID of the campaign this code belongs to',
    example: 'c1a2b3c4-d5e6-7890-abcd-1234567890ef',
  })
  @IsString()
  campaignId: string;

  @ApiProperty({
    description: 'The code that is to be used',
    example: 'R3S5WOFH',
    required: false,
  })
  @IsString()
  code: string;
}

import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsDateString,
  IsArray,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class CreateCampaignDto {
  @ApiProperty({ description: 'Name of the campaign', example: 'Summer Promo' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Description of the campaign',
    example: 'Earn rewards during our summer promotion.',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Description of the campaign',
    example:
      'When you hit the required reward point, you can claim your reward',
  })
  @IsString()
  instruction: string;

  @ApiProperty({
    description: 'Start date of the campaign',
    example: '2024-07-01T00:00:00Z',
    type: String,
    format: 'date-time',
  })
  @IsDateString()
  startDate: Date;

  @ApiProperty({
    description: 'End date of the campaign',
    example: '2024-08-01T00:00:00Z',
    type: String,
    format: 'date-time',
  })
  @IsDateString()
  endDate: Date;

  @ApiProperty({
    description: 'Primary color for the campaign',
    example: '#FF5733',
  })
  @IsString()
  primaryColor: string;

  @ApiProperty({
    description: 'Secondary color for the campaign',
    example: '#33C1FF',
  })
  @IsString()
  secondaryColor: string;

  @ApiProperty({
    description: 'Array of reward IDs to associate with the campaign',
    example: ['uuid-reward-1', 'uuid-reward-2'],
    required: true,
    type: [String],
  })
  @IsArray()
  @IsUUID('all', { each: true })
  rewards: string[];
}

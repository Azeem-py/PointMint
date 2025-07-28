import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CampaignParticipantDto {
  @ApiProperty({
    description: 'The ID of the associated campaign',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  campaignId: string;

  @ApiProperty({
    description: 'The name of the campaign participant',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'The email address of the campaign participant',
    example: 'john.doe@example.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;
}

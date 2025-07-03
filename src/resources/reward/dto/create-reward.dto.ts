import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt } from 'class-validator';

export class CreateRewardDto {
  @ApiProperty({ description: 'Name of the reward', example: 'Free Coffee' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Description of the reward',
    example: 'Get a free coffee after collecting 10 points.',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Points required to redeem the reward',
    example: 10,
  })
  @IsInt()
  requiredPoints: number;
}

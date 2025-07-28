import { forwardRef, Module } from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CampaignController } from './campaign.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campaign } from './entities/campaign.entity';
import { BusinessModule } from '../business/business.module';
import { RewardModule } from '../reward/reward.module';
import { ParticipantService } from './participant/participant.service';
import { CampaignParticipant } from './entities/participant.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Campaign, CampaignParticipant]),
    BusinessModule,
    RewardModule,
    AuthModule,
  ],
  controllers: [CampaignController],
  providers: [CampaignService, ParticipantService],
})
export class CampaignModule {}

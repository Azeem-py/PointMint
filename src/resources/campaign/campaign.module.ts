import { Module } from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CampaignController } from './campaign.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campaign } from './entities/campaign.entity';
import { BusinessModule } from '../business/business.module';
import { RewardModule } from '../reward/reward.module';

@Module({
  imports: [TypeOrmModule.forFeature([Campaign]), BusinessModule, RewardModule],
  controllers: [CampaignController],
  providers: [CampaignService],
})
export class CampaignModule {}

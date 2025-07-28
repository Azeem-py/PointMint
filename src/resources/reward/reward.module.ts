import { forwardRef, Module } from '@nestjs/common';
import { RewardService } from './reward.service';
import { RewardController } from './reward.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reward } from './entities/reward.entity';
import { BusinessModule } from '../business/business.module';
import { Code } from './entities/code.entity';
import { Campaign } from '../campaign/entities/campaign.entity';
import { StaffModule } from '../staff/staff.module';
import { Activity } from './entities/activity.entity';
import { CampaignParticipant } from '../campaign/entities/participant.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Reward,
      Code,
      Campaign,
      Activity,
      CampaignParticipant,
    ]),
    BusinessModule,
    StaffModule,
  ],
  controllers: [RewardController],
  providers: [RewardService],
  exports: [RewardService],
})
export class RewardModule {}

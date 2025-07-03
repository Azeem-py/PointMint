import { Injectable } from '@nestjs/common';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { Campaign } from './entities/campaign.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Business } from '../business/entities/business.entity';
import { Reward } from '../reward/entities/reward.entity';
import { RewardService } from '../reward/reward.service';

@Injectable()
export class CampaignService {
  constructor(
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    private readonly rewardService: RewardService,
  ) {}
  async create(createCampaignDto: CreateCampaignDto, business: Business) {
    const rewards: Reward[] = await this.rewardService.findRewardsByIds(
      createCampaignDto.rewards,
    );
    const campaign = this.campaignRepository.create({
      ...createCampaignDto,
      business,
      rewards,
    });
    await this.campaignRepository.save(campaign);
    return campaign;
  }

  findAll() {
    return `This action returns all campaign`;
  }

  findOne(id: number) {
    return `This action returns a #${id} campaign`;
  }

  update(id: number, updateCampaignDto: UpdateCampaignDto) {
    return `This action updates a #${id} campaign`;
  }

  remove(id: number) {
    return `This action removes a #${id} campaign`;
  }
}

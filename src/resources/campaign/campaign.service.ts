import { Injectable } from '@nestjs/common';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { Campaign } from './entities/campaign.entity';
import { Repository, MoreThan } from 'typeorm';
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

  async findAllByBusiness(
    businessId: string,
    isActive?: boolean,
    page: number = 1,
    limit: number | string = 10,
  ) {
    const isAll = limit === 0 || limit === 'all';
    const pageNum = Number(page) || 1;
    const limitNum = limit === 'all' ? 0 : Number(limit) || 10;

    let data: Campaign[], total: number;

    if (isAll) {
      if (isActive) {
        data = await this.campaignRepository.find({
          where: {
            business: { id: businessId },
            isActive,
            endDate: MoreThan(new Date()),
          },
          order: { created_at: 'DESC' },
        });
        total = data.length;
      } else {
        data = await this.campaignRepository.find({
          where: {
            business: { id: businessId },
          },
          order: { created_at: 'DESC' },
        });
        total = data.length;
      }
    } else {
      [data, total] = await this.campaignRepository.findAndCount({
        where: {
          business: { id: businessId },
          endDate: MoreThan(new Date()),
        },
        relations: ['rewards'],
        order: { created_at: 'DESC' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      });
    }

    const nextPage = !isAll && pageNum * limitNum < total ? pageNum + 1 : null;

    return {
      data,
      currentPage: pageNum,
      nextPage: isAll ? null : nextPage,
      total,
    };
  }

  async findOne(id: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id },
      relations: ['rewards', 'business'],
    });
    return campaign;
  }

  update(id: number, updateCampaignDto: UpdateCampaignDto) {
    return `This action updates a #${id} campaign`;
  }

  remove(id: number) {
    return `This action removes a #${id} campaign`;
  }
}

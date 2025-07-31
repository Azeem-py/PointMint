import { Injectable } from '@nestjs/common';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { Campaign } from './entities/campaign.entity';
import { Repository, MoreThan } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Business } from '../business/entities/business.entity';
import { Reward } from '../reward/entities/reward.entity';
import { RewardService } from '../reward/reward.service';
import { CodeType } from '../reward/enum/code-type.enum';
import { CampaignParticipant } from './entities/participant.entity';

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
    withRewards?: boolean,
    page: number = 1,
    limit: number | string = 10,
  ) {
    const isAll = limit === 0 || limit === 'all';
    const pageNum = Number(page) || 1;
    const limitNum = limit === 'all' ? 0 : Number(limit) || 10;

    // Build where clause dynamically
    const where: any = {
      business: { id: businessId },
      endDate: MoreThan(new Date()),
    };
    if (typeof isActive === 'boolean') {
      where.isActive = isActive;
    }

    const relations: string[] = [];
    if (withRewards) {
      relations.push('rewards');
    }

    let data: Campaign[], total: number;

    if (isAll) {
      data = await this.campaignRepository.find({
        where,
        relations,
        order: { created_at: 'DESC' },
      });
      total = data.length;
    } else {
      [data, total] = await this.campaignRepository.findAndCount({
        where,
        relations,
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

  async getCamapaignRewards(campaignId: string) {
    const rewards = this.campaignRepository.find({
      where: { id: campaignId },
      relations: ['rewards'],
    });
  }

  async findOne(id: string, includeParticipants: boolean = false) {
    const relations = ['rewards', 'business'];
    includeParticipants && relations.push('participants');
    const campaign = await this.campaignRepository.findOne({
      where: { id },
      relations,
    });
    return campaign;
  }

  async analytics(businessId: string) {
    const campaigns = await this.campaignRepository.find({
      where: { business: { id: businessId } },
      relations: [
        'codes',
        'participants',
        'codes.activities',
        'participants.activities',
        'participants.activities.code',
        'participants.campaign',
      ],
    });

    const totalCampaign: number = campaigns.length || 0;
    let activeCampaign: number = 0;
    let totalRedeem: number = 0;
    let customers: number = 0;

    // Track campaign performance for ranking
    const campaignPerformance: Array<{
      campaign: Campaign;
      totalActivities: number;
      redeemedRewards: number;
    }> = [];

    // Track participant performance for ranking
    const participantPerformance: Array<{
      participant: CampaignParticipant;
      totalPoints: number;
      redeemedRewards: number;
    }> = [];

    campaigns.forEach((campaign) => {
      if (campaign.isActive && campaign.endDate >= new Date()) {
        activeCampaign++;
      }
      const campaignParticipants = campaign.participants.length || 0;
      customers += campaignParticipants;

      let totalActivities = 0;
      let redeemedRewards = 0;

      const { codes } = campaign;
      codes.forEach((code) => {
        if (code.type === CodeType.REDEEM) {
          const usage = code.usage || 0;
          totalRedeem += usage;
          redeemedRewards += usage;
        }

        // Count activities for this code
        const codeActivities = code.activities?.length || 0;
        totalActivities += codeActivities;
      });

      campaignPerformance.push({
        campaign,
        totalActivities,
        redeemedRewards,
      });

      // Process participants for ranking
      campaign.participants.forEach((participant) => {
        console.log('activities', participant.activities);
        let pointsEarned = 0;
        let participantRedeemedRewards = 0;

        // Calculate points earned from EARN activities only
        participant.activities?.forEach((activity) => {
          if (activity.code?.type === CodeType.EARN) {
            // Add points earned from this earning activity
            pointsEarned += activity.code.points || 0;
          } else if (activity.code?.type === CodeType.REDEEM) {
            // Count redeemed rewards (not points used)
            participantRedeemedRewards++;
          }
        });

        participantPerformance.push({
          participant,
          totalPoints: pointsEarned, // Total points earned from EARN activities
          redeemedRewards: participantRedeemedRewards,
        });
      });
    });

    const top10Campaigns = campaignPerformance
      .sort((a, b) => {
        if (a.totalActivities !== b.totalActivities) {
          // Higher activities first
          return b.totalActivities - a.totalActivities;
        }
        // If tied, higher redeemed rewards first
        return b.redeemedRewards - a.redeemedRewards;
      })
      .slice(0, 10)
      .map((item, index) => ({
        rank: index + 1,
        id: item.campaign.id,
        name: item.campaign.name,
        totalActivities: item.totalActivities,
        redeemedRewards: item.redeemedRewards,
        isActive: item.campaign.isActive && item.campaign.endDate >= new Date(),
      }));

    const topParticipants = participantPerformance
      .sort((a, b) => {
        if (a.totalPoints !== b.totalPoints) {
          // Higher points first
          return b.totalPoints - a.totalPoints;
        }
        // If tied, higher redeemed rewards first
        return b.redeemedRewards - a.redeemedRewards;
      })
      .slice(0, 10)
      .map((item, index) => {
        const { participant, redeemedRewards, totalPoints } = item;
        return {
          rank: index + 1,
          id: participant.id,
          name: `${participant.name}-${participant.email}`,
          campaignName: participant.campaign.name,
          totalPoints: totalPoints,
          redeemedRewards: redeemedRewards,
        };
      });

    return {
      totalCampaign,
      activeCampaign,
      totalRedeem,
      customers,
      top10Campaigns,
      topParticipants,
    };
  }

  update(id: number, updateCampaignDto: UpdateCampaignDto) {
    return `This action updates a #${id} campaign`;
  }

  remove(id: number) {
    return `This action removes a #${id} campaign`;
  }
}

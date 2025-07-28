import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRewardDto } from './dto/create-reward.dto';
import { UpdateRewardDto } from './dto/update-reward.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Reward } from './entities/reward.entity';
import { In, Repository } from 'typeorm';
import { Business } from '../business/entities/business.entity';
import { Code } from './entities/code.entity';
import { CreateCodeDto } from './dto/create-code.dto';
import { CodeType } from './enum/code-type.enum';
import { Campaign } from '../campaign/entities/campaign.entity';
import { Staff } from '../staff/entities/staff.entity';
import { nanoid } from 'nanoid';
import { Activity } from './entities/activity.entity';
import { CampaignParticipant } from '../campaign/entities/participant.entity';

@Injectable()
export class RewardService {
  constructor(
    @InjectRepository(Reward)
    private rewardRepository: Repository<Reward>,
    @InjectRepository(Code)
    private codeRepository: Repository<Code>,
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    @InjectRepository(Activity)
    private activityRepository: Repository<Activity>,
    @InjectRepository(CampaignParticipant)
    private participantRepository: Repository<CampaignParticipant>,
  ) {}

  async create(createRewardDto: CreateRewardDto, business: Business) {
    const reward = this.rewardRepository.create({
      ...createRewardDto,
      business,
    });
    await this.rewardRepository.save(reward);
    return reward;
  }

  async findAllByBusiness(
    businessId: string,
    page = 1,
    limit: number | string = 10,
  ) {
    // Convert to numbers if not 'all'
    const isAll = limit === 0 || limit === 'all';
    const pageNum = Number(page) || 1;
    const limitNum = limit === 'all' ? 0 : Number(limit) || 10;

    let data: any[], total: number;

    if (isAll) {
      data = await this.rewardRepository.find({
        where: { business: { id: businessId } },
        order: { created_at: 'DESC' },
      });
      total = data.length;
    } else {
      [data, total] = await this.rewardRepository.findAndCount({
        where: { business: { id: businessId } },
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

  async findRewardsByIds(ids: string[]): Promise<Reward[]> {
    return this.rewardRepository.find({ where: { id: In(ids) } });
  }

  async checkRewardExists(id: string): Promise<boolean> {
    const reward = this.rewardRepository.exists({ where: { id } });
    return reward;
  }

  async findOne(id: string) {
    const reward = await this.rewardRepository.findOne({
      where: { id },
      relations: ['campaigns'],
    });
    return reward;
  }

  update(id: number, updateRewardDto: UpdateRewardDto) {
    return `This action updates a #${id} reward`;
  }

  remove(id: number) {
    return `This action removes a #${id} reward`;
  }

  //CODE SERVICE

  private generateCode(length: number = 8): string {
    return nanoid(length).toUpperCase();
  }

  async checkCodeExist(code: string): Promise<boolean> {
    const exist = await this.codeRepository.exists({ where: { code } });
    return exist;
  }

  async createCode(payload: CreateCodeDto, staff: Staff) {
    const { campaignId, rewardId, type } = payload;
    let code: Code;
    if (type === CodeType.REDEEM) {
      if (!rewardId) {
        throw new NotFoundException(`Please select a reward`);
      }

      const reward = await this.findOne(rewardId);
      if (!reward) {
        throw new NotFoundException(
          `The selected reward doesn't exist or has been deleted`,
        );
      }
      const campaigns = reward.campaigns;
      const campaign = campaigns.find((campaign) => campaign.id === campaignId);

      if (!campaign) {
        throw new NotFoundException(
          `The selected campaign doesn't exist or has been deleted`,
        );
      }

      code = this.codeRepository.create({
        ...payload,
        reward,
        campaign,
        staff,
      });
    }

    if (type === CodeType.EARN) {
      const campaign = await this.campaignRepository.findOne({
        where: { id: campaignId },
      });
      if (!campaign) {
        throw new NotFoundException(
          `The selected campaign doesn't exist or has been deleted`,
        );
      }

      code = this.codeRepository.create({ ...payload, campaign, staff });
    }
    let generatedCode: string;
    let codeExist: boolean;
    let attempts = 0;
    const maxAttempts = 5;
    do {
      generatedCode = this.generateCode();
      codeExist = await this.checkCodeExist(generatedCode);
      attempts++;
    } while (codeExist && attempts < maxAttempts);
    if (codeExist) {
      throw new Error('Failed to generate a unique code after 5 attempts');
    }
    code.code = generatedCode;
    await this.codeRepository.save(code);

    return code;
  }

  async getCodeByStaff(staffId: string, page: number = 1, limit: number = 10) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;

    const [data, total] = await this.codeRepository.findAndCount({
      where: { staff: { id: staffId } },
      relations: ['campaign', 'reward'],
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    });

    const nextPage = pageNum * limitNum < total ? pageNum + 1 : null;

    return {
      data,
      currentPage: pageNum,
      nextPage,
      total,
    };
  }

  async findCode(code: string) {
    return this.codeRepository.findOne({ where: { code } });
  }

  async getCampaignAndCode(campaignId: string, code: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: ['codes', 'participants', 'codes.reward'],
    });

    return campaign;
  }

  async redeemCode(participant: CampaignParticipant, code: Code) {
    const activity = this.activityRepository.create({ code, participant });
    const { points, reward } = code;

    let message: string;

    console.log(points, reward);

    if (points) {
      participant.balance += points;
      message = `You have been rewarded ${points} point`;
    } else if (reward) {
      participant.balance -= reward.requiredPoints;
      message = `You have successfully redeemed ${reward.name}`;
    }

    await this.activityRepository.save(activity);
    await this.participantRepository.save(participant);

    code.usage += 1;
    await this.codeRepository.save(code);
    console.log({ message, balance: participant.balance });
    return { message, balance: participant.balance };
  }
}

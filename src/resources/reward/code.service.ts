import { Injectable } from '@nestjs/common';
import { CreateRewardDto } from './dto/create-reward.dto';
import { UpdateRewardDto } from './dto/update-reward.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Reward } from './entities/reward.entity';
import { In, Repository } from 'typeorm';
import { Business } from '../business/entities/business.entity';

@Injectable()
export class RewardService {
  constructor(
    @InjectRepository(Reward)
    private rewardRepository: Repository<Reward>,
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

  findOne(id: number) {
    return `This action returns a #${id} reward`;
  }

  update(id: number, updateRewardDto: UpdateRewardDto) {
    return `This action updates a #${id} reward`;
  }

  remove(id: number) {
    return `This action removes a #${id} reward`;
  }
}

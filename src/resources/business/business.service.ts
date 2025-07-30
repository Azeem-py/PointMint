import { Injectable } from '@nestjs/common';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Business } from './entities/business.entity';
import { Repository } from 'typeorm';
import { CodeType } from '../reward/enum/code-type.enum';

@Injectable()
export class BusinessService {
  constructor(
    @InjectRepository(Business)
    private businessRepository: Repository<Business>,
  ) {}

  create(createBusinessDto: CreateBusinessDto) {
    return 'This action adds a new business';
  }

  findAll() {
    return `This action returns all business`;
  }

  async findOne(id: string) {
    const business = await this.businessRepository.findOne({
      where: { id },
    });
    return business;
  }

  async findBusinessFromStaff(staffId: string) {
    console.log(staffId);
    const business = await this.businessRepository
      .createQueryBuilder('business')
      .leftJoin('business.staffs', 'staff')
      .where('staff.id = :staffId', { staffId })
      .leftJoinAndSelect('business.user', 'user')
      .getOne();
    return business;
  }

  async summary(id: string) {
    const business = await this.businessRepository.findOne({
      where: { id },
      relations: [
        'staffs',
        'campaigns',
        'rewards',
        'campaigns.participants',
        'campaigns.codes',
      ],
    });

    const { rewards, campaigns, staffs } = business;

    const totalRewards = rewards.length;
    const totalStaffs = staffs.length;
    const totalCampaign: number = campaigns.length || 0;
    let totalParticipants: number = 0;
    let totalRedeem: number = 0;
    let activeCampaign: number = 0;

    campaigns.forEach((campaign) => {
      if (campaign.isActive && campaign.endDate >= new Date()) {
        activeCampaign++;
      }
      const participants = campaign.participants.length;
      totalParticipants += participants;
      const { codes } = campaign;
      codes.forEach((code) => {
        if (code.type === CodeType.REDEEM) {
          const usage = code.usage || 0;
          totalRedeem += usage;
        }
      });
    });

    return {
      totalCampaign,
      totalRewards,
      totalRedeem,
      totalStaffs,
      totalParticipants,
      activeCampaign,
    };
  }

  update(id: number, updateBusinessDto: UpdateBusinessDto) {
    return `This action updates a #${id} business`;
  }

  remove(id: number) {
    return `This action removes a #${id} business`;
  }
}

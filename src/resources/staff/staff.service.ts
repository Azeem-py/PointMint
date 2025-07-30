import { Injectable } from '@nestjs/common';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Staff } from './entities/staff.entity';
import { Repository } from 'typeorm';
import { CodeType } from '../reward/enum/code-type.enum';
import { Activity } from '../reward/entities/activity.entity';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(Staff)
    private staffRepository: Repository<Staff>,
  ) {}

  create(createStaffDto: CreateStaffDto) {
    return 'This action adds a new staff';
  }

  async findAllBusinessStaff(businessId: string, page = 1, limit = 10) {
    const [data, total] = await this.staffRepository.findAndCount({
      where: { business: { id: businessId } },
      relations: ['user'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const nextPage = page * limit < total ? page + 1 : null;

    return {
      data,
      currentPage: page,
      nextPage,
      total,
    };
  }

  async getStaffBusiness(staffId: string) {
    const staff = await this.staffRepository.findOne({
      where: { id: staffId },
      relations: ['business', 'user'],
    });
    // const business = staff?.business;
    return staff;
  }

  async findOne(id: string) {
    const staff = await this.staffRepository.findOne({ where: { id } });
    return staff;
  }

  async dashboardSummary(id: string) {
    const staff = await this.staffRepository.findOne({
      where: { id },
      relations: ['codes', 'codes.activities', 'codes.reward'],
    });

    const totalCodes = staff.codes.length;

    const activeCodes = staff.codes.map(
      (code) => code.isActive && code.expires >= new Date(),
    ).length;

    let transactions: number = 0;
    let pointEarned: number = 0;
    let pointRedeemed: number = 0;

    staff.codes.forEach((code) => {
      const activities = code.activities;
      const activitiesLength = activities.length;
      if (activitiesLength) {
        transactions += activitiesLength;
        activities.forEach(() => {
          const type = code.type;

          if (type === CodeType.EARN) {
            pointEarned += code.points;
          } else if (type === CodeType.REDEEM) {
            pointRedeemed += code.reward.requiredPoints;
          }
        });
      }
    });

    const netImpact: number = pointEarned - pointRedeemed;

    return {
      totalCodes,
      activeCodes,
      transactions,
      pointEarned,
      pointRedeemed,
      netImpact,
    };
  }

  async analytics(id: string) {
    const staff = await this.staffRepository.findOne({
      where: { id },
      relations: [
        'codes',
        'codes.activities',
        'codes.reward',
        'codes.campaign',
      ],
    });

    const codes = staff.codes;

    let earningCodes: number = 0;
    let redemptionCodes: number = 0;
    let pointsEarned: number = 0;
    let pointsRedeemed: number = 0;
    let earningCodeUse: number = 0;
    let redemptionCodeUse: number = 0;

    const allActivities: Activity[] = [];

    codes.forEach((code) => {
      const { type, usage, reward, points, activities } = code;

      allActivities.push(...activities);

      if (type === CodeType.EARN) {
        earningCodes += 1;
        if (usage) {
          earningCodeUse += usage;
          const pointsEarnedWithCode = usage * points;
          pointsEarned += pointsEarnedWithCode;
        }
      } else if (type === CodeType.REDEEM) {
        redemptionCodes += 1;
        if (usage) {
          redemptionCodeUse += usage;
          const pointsRedeemedWithCode = usage * reward.requiredPoints;
          pointsRedeemed += pointsRedeemedWithCode;
        }
      }
    });

    allActivities.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

    const recentActivities = allActivities.slice(0, 10).map((activity) => {
      const parentCode = codes.find((code) =>
        code.activities.find((a) => a.id === activity.id),
      );

      const parentCodeCopy = { ...parentCode };
      delete parentCodeCopy.activities;
      return {
        ...activity,
        code: parentCodeCopy,
      };
    });

    const topActiveCodes = codes
      .slice()
      .sort((a, b) => (b.activities?.length || 0) - (a.activities?.length || 0))
      .slice(0, 10);

    return {
      earningCodes,
      redemptionCodes,
      redemptionCodeUse,
      pointsEarned,
      pointsRedeemed,
      earningCodeUse,
      recentActivities,
      topActiveCodes,
    };
  }

  update(id: number, updateStaffDto: UpdateStaffDto) {
    return `This action updates a #${id} staff`;
  }

  remove(id: number) {
    return `This action removes a #${id} staff`;
  }
}

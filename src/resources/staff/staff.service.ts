import { Injectable } from '@nestjs/common';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Staff } from './entities/staff.entity';
import { Repository } from 'typeorm';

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

  update(id: number, updateStaffDto: UpdateStaffDto) {
    return `This action updates a #${id} staff`;
  }

  remove(id: number) {
    return `This action removes a #${id} staff`;
  }
}

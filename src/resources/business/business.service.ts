import { Injectable } from '@nestjs/common';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Business } from './entities/business.entity';
import { Repository } from 'typeorm';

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

  update(id: number, updateBusinessDto: UpdateBusinessDto) {
    return `This action updates a #${id} business`;
  }

  remove(id: number) {
    return `This action removes a #${id} business`;
  }
}

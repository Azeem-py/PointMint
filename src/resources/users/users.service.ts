import { Injectable } from '@nestjs/common';
import { CreateBusinessUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { HashService } from '../../common/hash/hash.service';
import { UserRole } from '../../common/role.enum';
import { Business } from '../business/entities/business.entity';
import { CreateStaffDto } from '../staff/dto/create-staff.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Business)
    private businessRepo: Repository<Business>,

    private readonly hashService: HashService,
  ) {}

  async checkEmailExists(email: string): Promise<boolean> {
    try {
      if (!email) {
        throw new Error('Email is required');
      }
      const emailExists = await this.userRepository.exists({
        where: { email },
      });
      return emailExists;
    } catch (error) {
      throw new Error(`Failed to check email existence: ${error.message}`);
    }
  }

  async createBusiness(createBusinessDto: CreateBusinessUserDto) {
    const { password, email, name } = createBusinessDto;
    const hashed = await this.hashService.hashPassword(password);
    const user = this.userRepository.create({
      email,
      password: hashed,
      role: UserRole.ADMIN,
      isActive: true,
      business: {
        name,
      },
    });
    await this.userRepository.save(user);
    delete user.password;
    return user;
  }

  async createStaff(createBusinessDto: CreateStaffDto, business: Business) {
    const { password, email, name } = createBusinessDto;
    const hashed = await this.hashService.hashPassword(password);
    const user = this.userRepository.create({
      email,
      password: hashed,
      role: UserRole.STAFF,
      isActive: true,
      staff: {
        name,
        business,
      },
    });
    await this.userRepository.save(user);
    delete user.password;
    return user;
  }

  findAll() {
    return `This action returns all users`;
  }

  async findOneByEmail(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['business', 'staff'],
    });
    return user;
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    return user;
  }

  async findOneBusinessUser(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['business'],
    });
    return user;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}

import { Injectable } from '@nestjs/common';
import { CreateBusinessUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { HashService } from 'src/common/hash/hash.service';
import { UserRole } from 'src/common/role.enum';
import { Business } from '../business/entities/business.entity';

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
    // const business = this.businessRepo.create({ name, user });
    // await this.businessRepo.save(business);
    delete user.password;
    return user;
  }

  findAll() {
    return `This action returns all users`;
  }

  async findOneByEmail(email: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    return user;
  }

  async findOne(id: string) {
    console.log('finding user with id ', id);
    const user = await this.userRepository.findOne({ where: { id } });
    return user;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}

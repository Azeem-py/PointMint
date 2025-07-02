import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { HashService } from 'src/common/hash/hash.service';
import { createTokenInterface } from 'src/common/types/auth.interface';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from 'src/common/role.enum';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly hashService: HashService,
    private readonly jwtService: JwtService,
  ) {}

  async comparePassword(password: string, email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      select: ['id', 'email', 'password'],
    });
    const isPasswordCorrect = await this.hashService.comparePassword(
      password,
      user.password,
    );
    return isPasswordCorrect;
  }

  createToken(payload: createTokenInterface) {
    if (payload) {
      console.log('createToken', payload);
      const accessToken = this.jwtService.sign(payload, {
        expiresIn: '30m',
      });

      const refreshToken = this.jwtService.sign(payload, {
        expiresIn: '7d',
      });

      return {
        accessToken,
        refreshToken,
      };
    }
  }

  async createLogin(payload: createTokenInterface) {
    return this.createToken({ ...payload });
  }
}

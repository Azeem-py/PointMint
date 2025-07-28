import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { HashService } from '../../common/hash/hash.service';
import { createTokenInterface } from '../../common/types/auth.interface';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '../../common/role.enum';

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

  createToken(
    payload: createTokenInterface,
    accessTokenExpiry?: string,
    refreshTokenExpiry?: string,
  ) {
    if (payload) {
      const accessToken = this.jwtService.sign(payload, {
        expiresIn: accessTokenExpiry || '30m',
      });

      const refreshToken = this.jwtService.sign(payload, {
        expiresIn: refreshTokenExpiry || '7d',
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

  async refreshAccessToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
        relations: ['business', 'staff'],
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Determine entityId based on user role
      let entityId;
      if (user.role === UserRole.ADMIN) {
        entityId = user.business?.id;
      } else if (user.role === UserRole.STAFF) {
        entityId = user.staff?.id;
      }

      // Create new token payload
      const tokenPayload: createTokenInterface = {
        sub: user.id,
        role: user.role,
        email: user.email,
        entityId,
      };

      const newAccessToken = this.jwtService.sign(tokenPayload, {
        expiresIn: '30m',
      });
      const newRefreshToken = this.jwtService.sign(tokenPayload, {
        expiresIn: '7d',
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }
}

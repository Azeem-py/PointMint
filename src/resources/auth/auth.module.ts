import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { HashService } from 'src/common/hash/hash.service';
import { APIKeyService } from './key.service';
import { APIKey } from './entities/api-keys.entity';
import { JwtStrategy } from 'src/common/strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRY_TIMEFRAME'),
        },
      }),
    }),
    TypeOrmModule.forFeature([User, APIKey]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UsersService,
    HashService,
    APIKeyService,
    JwtStrategy,
  ],
})
export class AuthModule {}

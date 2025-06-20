import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { APIKey } from './entities/api-keys.entity';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class APIKeyService {
  constructor(
    @InjectRepository(APIKey)
    private apikeyRepo: Repository<APIKey>,
    private readonly configService: ConfigService,
  ) {}

  createKey() {
    const prefix: string = this.configService.get<string>('API_KEY_PREFIX');
    const key = randomBytes(32).toString('hex');
    return `${prefix}${key}`;
  }

  async assignKeyToUser(user: User) {
    const key = this.createKey();
    const apiKeyEntry = await this.apikeyRepo.create({
      key,
      user,
    });

    await this.apikeyRepo.save(apiKeyEntry);
    return apiKeyEntry.key;
  }

  async checkApiKey(key: string) {
    const api_key = await this.apikeyRepo.exists({
      where: { key, revoke: false },
    });

    return api_key;
  }

  async revokeAPIKey(apiKey: APIKey) {
    apiKey.revoke = true;
    await this.apikeyRepo.save(apiKey);
    return true;
  }
}

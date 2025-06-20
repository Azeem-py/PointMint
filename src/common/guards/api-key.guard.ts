import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { Reflector } from '@nestjs/core';
import { APIKeyService } from 'src/resources/auth/key.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private configService: ConfigService,
    private apiKeyService: APIKeyService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    let apiKey = request.headers['x-api-key'];
    if (Array.isArray(apiKey)) {
      apiKey = apiKey[0];
    }

    if (!apiKey) {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    const keyExists = await this.apiKeyService.checkApiKey(apiKey);
    if (!keyExists) {
      throw new UnauthorizedException('Invalid API key');
    }
    return true;
  }
}

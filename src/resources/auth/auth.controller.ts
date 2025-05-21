import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UsersService } from '../users/users.service';
import { ErrorFactory } from 'src/common/errors/error.factory';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { createTokenInterface } from 'src/common/types/auth.interface';
import { UserRole } from 'src/common/role.enum';
import { APIKeyService } from './key.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UsersService,
    private readonly apiService: APIKeyService,
  ) {}

  @Post('admin')
  async create(@Body() createAuthDto: CreateAuthDto) {
    const { email, password } = createAuthDto;
    const user = await this.userService.findOneByEmail(email);
    if (!user) throw ErrorFactory.invalidCredentials();
    const validPassword = await this.authService.comparePassword(
      password,
      email,
    );
    if (!validPassword) throw ErrorFactory.invalidCredentials();

    const { id, role } = user;

    return this.authService.adminLogin({ id, role, email });
  }

  // @UseGuards(JwtAuthGuard)
  @Post('/get-api-key')
  async createApiKey(@Req() req) {
    const user: createTokenInterface = req.user;

    if (user.role === UserRole.ADMIN) throw ErrorFactory.permissionError();
    const userData = await this.userService.findOne(user.id);
    const key = await this.apiService.assignKeyToUser(userData);
    return { status: 'API Key created successfully', key };
  }
}

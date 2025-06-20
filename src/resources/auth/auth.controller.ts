import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UsersService } from '../users/users.service';
import { ErrorFactory } from 'src/common/errors/error.factory';
import { createTokenInterface } from 'src/common/types/auth.interface';
import { UserRole } from 'src/common/role.enum';
import { APIKeyService } from './key.service';
import { Public } from 'src/common/decorators/public.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth')
@UseGuards(RolesGuard)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UsersService,
    private readonly apiService: APIKeyService,
  ) {}

  @ApiOperation({ summary: 'Authenticate as admin' })
  @ApiResponse({
    status: 201,
    description: 'Admin authenticated successfully.',
  })
  @ApiResponse({ status: 400, description: 'Invalid credentials.' })
  @Public()
  @Post('admin')
  async create(@Body() createAuthDto: CreateAuthDto) {
    const { email, password } = createAuthDto;
    const user = await this.userService.findOneByEmail(email);
    console.log(user);
    if (!user) throw ErrorFactory.invalidCredentials();
    const validPassword = await this.authService.comparePassword(
      password,
      email,
    );
    if (!validPassword) throw ErrorFactory.invalidCredentials();

    const { id, role } = user;

    return this.authService.createLogin({ sub: id, role, email });
  }

  @ApiOperation({ summary: 'Create API key for admin' })
  @ApiResponse({ status: 201, description: 'API Key created successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  @Post('/get-api-key')
  @Roles(UserRole.SUPER_ADMIN)
  async createApiKey(@Req() req) {
    const user: createTokenInterface = req.user;
    console.log(user);
    const userData = await this.userService.findOne(user.sub);
    console.log(userData);
    const key = await this.apiService.assignKeyToUser(userData);
    return { status: 'API Key created successfully', key };
  }
}

import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UsersService } from '../users/users.service';
import { ErrorFactory } from 'src/common/errors/error.factory';
import { Public } from 'src/common/decorators/public.decorator';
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

    const {
      id,
      role,
      business: { id: businessId },
    } = user;

    return this.authService.createLogin({
      sub: id,
      role,
      email,
      entityId: businessId,
    });
  }
}

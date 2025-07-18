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
import { UserRole } from 'src/common/role.enum';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth')
@UseGuards(RolesGuard)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UsersService,
  ) {}

  @ApiOperation({ summary: 'Authenticate as user' })
  @ApiResponse({
    status: 201,
    description: 'User authenticated successfully.',
  })
  @ApiResponse({ status: 400, description: 'Invalid credentials.' })
  @Public()
  @Post('')
  async create(@Body() createAuthDto: CreateAuthDto) {
    const { email, password } = createAuthDto;
    const user = await this.userService.findOneByEmail(email);
    if (!user || user.role !== createAuthDto.role)
      throw ErrorFactory.invalidCredentials();
    const validPassword = await this.authService.comparePassword(
      password,
      email,
    );
    if (!validPassword) throw ErrorFactory.invalidCredentials();

    const { id, role } = user;
    let entityId;

    if (user.role === UserRole.ADMIN) entityId = user.business.id;
    else if (user.role === UserRole.STAFF) entityId = user.staff.id;

    return this.authService.createLogin({
      sub: id,
      role,
      email,
      entityId,
    });
  }

  async staffLogin(@Body() payload: CreateAuthDto) {
    const { email, password } = payload;
    const user = await this.userService.findOneByEmail(email);
    if (!user) throw ErrorFactory.invalidCredentials();
    const validPassword = await this.authService.comparePassword(
      password,
      email,
    );
    if (!validPassword) throw ErrorFactory.invalidCredentials();
  }
}

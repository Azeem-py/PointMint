import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto, RefreshAuthDto } from './dto/create-auth.dto';
import { UsersService } from '../users/users.service';
import { ErrorFactory } from '../../common/errors/error.factory';
import { Public } from '../../common/decorators/public.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UserRole } from '../../common/role.enum';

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

    const auth = await this.authService.createLogin({
      sub: id,
      role,
      email,
      entityId,
    });

    const name = role === UserRole.ADMIN ? user.business.name : user.staff.name;
    return { auth, name, role };
  }

  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Access token refreshed successfully.',
  })
  @ApiResponse({ status: 400, description: 'Invalid refresh token.' })
  @Public()
  @Post('refresh')
  async refreshToken(@Body() payload: RefreshAuthDto) {
    try {
      return await this.authService.refreshAccessToken(payload.refreshToken);
    } catch (error) {
      throw ErrorFactory.invalidCredentials();
    }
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

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateBusinessUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ErrorFactory } from '../../common/errors/error.factory';
import { UserRole } from 'src/common/role.enum';
import { Public } from 'src/common/decorators/public.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Create a business user' })
  @ApiResponse({
    status: 201,
    description: 'Business user created successfully.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @Public()
  @Post('/create-business')
  async createBusiness(@Body() createBusinessDto: CreateBusinessUserDto) {
    const { email, password, confirm_password } = createBusinessDto;
    const emailExists = await this.usersService.checkEmailExists(email);
    if (emailExists) throw ErrorFactory.existingEmail();
    if (password !== confirm_password)
      throw ErrorFactory.passwordsFieldMismatch();
    const data: CreateBusinessUserDto = {
      ...createBusinessDto,
      role: UserRole.ADMIN,
    };
    return this.usersService.createBusiness(data);
  }

  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'List of users.' })
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiResponse({ status: 200, description: 'User found.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @ApiOperation({ summary: 'Update a user by ID' })
  @ApiResponse({ status: 200, description: 'User updated.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @ApiOperation({ summary: 'Delete a user by ID' })
  @ApiResponse({ status: 200, description: 'User deleted.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}

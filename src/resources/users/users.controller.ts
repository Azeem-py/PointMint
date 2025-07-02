import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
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
import { CreateStaffDto } from '../staff/dto/create-staff.dto';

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

    return this.usersService.createBusiness(createBusinessDto);
  }

  @ApiOperation({ summary: 'Create a staff user' })
  @ApiResponse({
    status: 201,
    description: 'Staff user created successfully.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @Post('/create-staff')
  async createStaff(@Body() createStaffDto: CreateStaffDto, @Req() request) {
    const { email } = createStaffDto;
    const emailExists = await this.usersService.checkEmailExists(email);
    if (emailExists) throw ErrorFactory.existingEmail();

    const userId = request.user.id;
    console.log(userId);
    const user = await this.usersService.findOneBusinessUser(userId);
    console.log(user);
    const { business } = user;
    console.log(business);

    if (!business) throw ErrorFactory.businessError();

    return this.usersService.createStaff(createStaffDto, business);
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

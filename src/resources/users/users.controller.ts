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
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ErrorFactory } from '../../common/errors/error.factory';
import { UserRole } from 'src/common/role.enum';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Post('/create-admin')
  async createAdmin(@Body() createUserDto: CreateUserDto) {
    const { email, password, confirm_password } = createUserDto;
    const emailExists = await this.usersService.checkEmailExists(email);
    if (emailExists) throw ErrorFactory.existingEmail();
    if (password !== confirm_password)
      throw ErrorFactory.passwordsFieldMismatch();
    const data: CreateUserDto = { ...createUserDto, role: UserRole.ADMIN };
    return this.usersService.createAdmin(data);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}

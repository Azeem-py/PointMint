import { PartialType } from '@nestjs/mapped-types';
import { CreateBusinessUserDto } from './create-user.dto';
import { ApiExtraModels } from '@nestjs/swagger';

@ApiExtraModels()
export class UpdateUserDto extends PartialType(CreateBusinessUserDto) {}

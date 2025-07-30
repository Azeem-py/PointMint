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
import { BusinessService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { Request } from 'express';
import { ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@Controller('business')
@ApiBearerAuth()
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Post()
  create(@Body() createBusinessDto: CreateBusinessDto) {
    return this.businessService.create(createBusinessDto);
  }

  @Get()
  findAll() {
    return this.businessService.findAll();
  }

  @ApiOperation({
    summary: 'Get business information for the authenticated staff member',
  })
  @ApiResponse({
    status: 200,
    description: 'Business information retrieved successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Business not found.',
  })
  @Get('/staff')
  async findOneStaffBusiness(@Req() request: Request) {
    console.log('user ', request.user);
    const staffId = request.user.entityId; // Assuming this is the staff ID
    console.log('user id', staffId);
    return this.businessService.findBusinessFromStaff(staffId);
  }

  @Get('/summary')
  async summary(@Req() request) {
    const businessId: string = request.user.entityId;
    const summary = await this.businessService.summary(businessId);
    return summary;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.businessService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateBusinessDto: UpdateBusinessDto,
  ) {
    return this.businessService.update(+id, updateBusinessDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.businessService.remove(+id);
  }
}

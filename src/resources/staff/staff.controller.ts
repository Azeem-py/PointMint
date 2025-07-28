import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/role.enum';

@Controller('staff')
@ApiBearerAuth()
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Post()
  create(@Body() createStaffDto: CreateStaffDto) {
    return this.staffService.create(createStaffDto);
  }

  @ApiOperation({ summary: 'Get all staff for a business' })
  @ApiResponse({ status: 200, description: 'List of staff members.' })
  @ApiResponse({ status: 404, description: 'Business not found.' })
  @Get('business')
  findBusinessStaff(
    @Req() request,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const businessId = request.user.entityId;
    return this.staffService.findAllBusinessStaff(
      businessId,
      Number(page),
      Number(limit),
    );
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
  @UseGuards(RolesGuard)
  @Get('/business-info')
  @Roles(UserRole.STAFF)
  async findOneStaffBusiness(@Req() request) {
    const staffId = request.user.entityId;
    console.log('user id', staffId);
    const business = await this.staffService.getStaffBusiness(staffId);
    return business;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.staffService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateStaffDto: UpdateStaffDto) {
    return this.staffService.update(+id, updateStaffDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.staffService.remove(+id);
  }
}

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
} from '@nestjs/common';
import { RewardService } from './reward.service';
import { CreateRewardDto } from './dto/create-reward.dto';
import { UpdateRewardDto } from './dto/update-reward.dto';
import { BusinessService } from '../business/business.service';
import { ErrorFactory } from 'src/common/errors/error.factory';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('reward')
@ApiBearerAuth()
export class RewardController {
  constructor(
    private readonly rewardService: RewardService,
    private readonly businessServive: BusinessService,
  ) {}

  @ApiOperation({ summary: 'Create a new reward' })
  @ApiResponse({ status: 201, description: 'Reward created successfully.' })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or business not found.',
  })
  @Post()
  async create(@Body() createRewardDto: CreateRewardDto, @Req() request) {
    const userId = request.user.entityId;
    const business = await this.businessServive.findOne(userId);

    if (!business) throw ErrorFactory.businessError();
    return this.rewardService.create(createRewardDto, business);
  }

  @ApiOperation({ summary: 'Get all rewards for the authenticated business' })
  @ApiResponse({
    status: 200,
    description: 'List of rewards returned successfully.',
  })
  @Get('/business')
  findAllByBusiness(
    @Req() request,
    @Query('businessId') businessId: string,
    @Query('campaignId') campaignId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const userId = request.user.entityId;
    return this.rewardService.findAllByBusiness(
      businessId || userId,
      Number(page),
      Number(limit),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rewardService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRewardDto: UpdateRewardDto) {
    return this.rewardService.update(+id, updateRewardDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rewardService.remove(+id);
  }
}

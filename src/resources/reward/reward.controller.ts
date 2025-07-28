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
import { ErrorFactory } from '../../common/errors/error.factory';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { StaffService } from '../staff/staff.service';
import { CreateCodeDto } from './dto/create-code.dto';
import { UseCodeDto } from './dto/use-code.dto';

@Controller('reward')
@ApiBearerAuth()
export class RewardController {
  constructor(
    private readonly rewardService: RewardService,
    private readonly businessServive: BusinessService,
    private readonly staffServive: StaffService,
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
  async findOne(@Param('id') id: string) {
    return this.rewardService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRewardDto: UpdateRewardDto) {
    return this.rewardService.update(+id, updateRewardDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rewardService.remove(+id);
  }

  //CODES
  @ApiOperation({ summary: 'Create a new code for a campaign or reward' })
  @ApiResponse({ status: 201, description: 'Code created successfully.' })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or staff not found.',
  })
  @ApiResponse({ status: 404, description: 'Campaign not found.' })
  @ApiBody({
    type: CreateCodeDto,
    description: 'Payload to create a new code.',
  })
  @Post('code')
  async createCode(@Body() payload: CreateCodeDto, @Req() request) {
    try {
      const staffId = request.user.entityId;
      console.log(staffId);
      const staff = await this.staffServive.findOne(staffId);
      if (!staff) throw ErrorFactory.staffNotFound();
      const code = await this.rewardService.createCode(payload, staff);
      return code;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  @ApiOperation({ summary: 'Get all codes created by the authenticated staff' })
  @ApiResponse({
    status: 200,
    description: 'List of codes returned successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request or staff not found.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number for pagination',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
    example: 10,
  })
  @Get('staff/code')
  async getCode(
    @Req() request,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    try {
      const staffId: string = request.user.entityId;
      const codes = await this.rewardService.getCodeByStaff(
        staffId,
        page,
        limit,
      );
      return codes;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  @ApiOperation({ summary: 'Redeem or use a code for a campaign' })
  @ApiResponse({
    status: 200,
    description:
      'Code redeemed or used successfully. Returns a message describing the result.',
    schema: {
      type: 'string',
      example: 'You have been rewarded 10 point',
    },
  })
  @ApiBody({
    type: UseCodeDto,
    description: 'Payload containing campaignId and code to use/redeem',
    examples: {
      default: {
        summary: 'Example payload',
        value: {
          campaignId: '123e4567-e89b-12d3-a456-426614174000',
          code: 'ABC123XYZ',
        },
      },
    },
  })
  @Post('action')
  async useCode(@Body() payload: UseCodeDto, @Req() request) {
    const participantId: string = request.user.entityId;

    const { campaignId, code } = payload;

    const campaign = await this.rewardService.getCampaignAndCode(
      campaignId,
      code,
    );
    if (!campaign) throw ErrorFactory.campaignNotFound();
    const { participants, codes } = campaign;
    const Code = codes.find((Code) => Code.code === code);
    if (!Code) throw ErrorFactory.codeNotFound();

    const participant = participants.find(
      (participant) => participant.id === participantId,
    );
    if (!participant) throw ErrorFactory.userNotFound();

    const { usage, maxUsage } = Code;
    if (usage >= maxUsage) throw ErrorFactory.maxCodeUsage();

    if (Code.reward) {
      const requiredPoints = Code.reward.requiredPoints;
      const balance = participant.balance;

      if (balance < requiredPoints) throw ErrorFactory.insufficientBalance();
    }

    const response = await this.rewardService.redeemCode(participant, Code);
    console.log(response);
    return response;
  }
}

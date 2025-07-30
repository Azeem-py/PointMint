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
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { BusinessService } from '../business/business.service';
import { ErrorFactory } from '../../common/errors/error.factory';
import {
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Campaign } from './entities/campaign.entity';
import { CampaignParticipantDto } from './dto/participant/create-participant.dto';
import { ParticipantService } from './participant/participant.service';

@Controller('campaign')
@ApiBearerAuth()
export class CampaignController {
  constructor(
    private readonly campaignService: CampaignService,
    private readonly businessService: BusinessService,
    private readonly participantService: ParticipantService,
  ) {}

  @ApiOperation({ summary: 'Create a new campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created successfully.' })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or business not found.',
  })
  @ApiBody({
    type: CreateCampaignDto,
    description: 'Payload to create a new campaign',
  })
  @Post()
  async create(@Body() createCampaignDto: CreateCampaignDto, @Req() request) {
    const businessId: string = request.user.entityId;
    const business = await this.businessService.findOne(businessId);

    if (!business) throw ErrorFactory.businessError();

    return this.campaignService.create(createCampaignDto, business);
  }

  @ApiOperation({ summary: 'Get all campaigns for the authenticated business' })
  @ApiResponse({
    status: 200,
    description: 'List of campaigns returned successfully.',
  })
  @ApiQuery({
    name: 'business Id',
    required: false,
    type: String,
    description: 'Business id',
    example: 2323 - 23089940 - 2320830,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: String,
    description:
      "Number of items per page (default: 10). Use 'all' to fetch all.",
    example: 10,
  })
  @Get('/business')
  findAllByBusiness(
    @Req() request,
    @Query('businessId') businessId: string,
    @Query('isActive') isActive: boolean,
    @Query('withRewards') withRewards: boolean = true,
    @Query('page') page: number = 1,
    @Query('limit') limit: string | number = 10,
  ) {
    const userId = request.user.entityId;
    return this.campaignService.findAllByBusiness(
      businessId || userId,
      isActive,
      withRewards,
      page,
      limit,
    );
  }

  //PARTICIPANTS
  @ApiOperation({ summary: 'Add a participant to a campaign' })
  @ApiResponse({ status: 201, description: 'Participant added successfully.' })
  @ApiResponse({ status: 404, description: 'Campaign not found.' })
  @ApiBody({ type: CampaignParticipantDto })
  @Public()
  @Post('participant')
  async addParticipant(@Body() payload: CampaignParticipantDto) {
    const { campaignId } = payload;
    const campaign = await this.campaignService.findOne(campaignId, true);
    if (!campaign) throw ErrorFactory.campaignNotFound();
    const participant = await this.participantService.addNewParticipant(
      payload,
      campaign,
    );

    return participant;
  }

  @Get('/analytics')
  async analytics(@Req() request) {
    const businessId: string = request.user.entityId;
    const analytics = await this.campaignService.analytics(businessId);
    return analytics;
  }

  @ApiOperation({ summary: 'Get a campaign by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Campaign returned successfully.',
    type: Campaign,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid campaign ID or campaign not found.',
  })
  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    if (!id) throw ErrorFactory.campaignError();

    return this.campaignService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCampaignDto: UpdateCampaignDto,
  ) {
    return this.campaignService.update(+id, updateCampaignDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.campaignService.remove(+id);
  }
}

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
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { BusinessService } from '../business/business.service';
import { ErrorFactory } from 'src/common/errors/error.factory';
import {
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';

@Controller('campaign')
@ApiBearerAuth()
export class CampaignController {
  constructor(
    private readonly campaignService: CampaignService,
    private readonly businessService: BusinessService,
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

  @Get()
  findAll() {
    return this.campaignService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.campaignService.findOne(+id);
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

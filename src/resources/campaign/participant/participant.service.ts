import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CampaignParticipant } from '../entities/participant.entity';
import { Repository } from 'typeorm';
import { CampaignParticipantDto } from '../dto/participant/create-participant.dto';
import { Campaign } from '../entities/campaign.entity';
import { AuthService } from '../../auth/auth.service';
import { createTokenInterface } from '../../../common/types/auth.interface';
import { UserRole } from '../../../common/role.enum';

@Injectable()
export class ParticipantService {
  constructor(
    @InjectRepository(CampaignParticipant)
    private participantRepository: Repository<CampaignParticipant>,

    private readonly authService: AuthService,
  ) {}

  async addNewParticipant(payload: CampaignParticipantDto, campaign: Campaign) {
    let participant: CampaignParticipant;
    participant = campaign.participants.find(
      (participant) => payload.email === participant.email,
    );

    if (!participant) {
      participant = this.participantRepository.create({
        ...payload,
        campaign,
      });
      await this.participantRepository.save(participant);
    }

    const { email, id: sub, name, balance } = participant;

    const authPayload: createTokenInterface = {
      email,
      sub,
      entityId: sub,
      role: UserRole.CUSTOMER,
    };

    const auth = this.authService.createToken(authPayload, '20d', '30d');
    return { email, name, auth, balance };
  }

  async fineOne(id: string) {
    return this.participantRepository.findOne({ where: { id } });
  }
}

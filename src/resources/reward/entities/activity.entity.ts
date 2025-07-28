import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { CampaignParticipant } from '../../campaign/entities/participant.entity';
import { Entity, ManyToOne } from 'typeorm';
import { Code } from './code.entity';

@Entity('Campaign Activities')
export class Activity extends AbstractBaseEntity {
  @ManyToOne(() => CampaignParticipant, (participant) => participant.activities)
  participant: CampaignParticipant;

  @ManyToOne(() => Code, (code) => code.activities)
  code: Code;
}

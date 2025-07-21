import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { Column, Entity, ManyToOne } from 'typeorm';
import { Campaign } from './campaign.entity';

@Entity('Campaign Participants')
export class CampaignParticipant extends AbstractBaseEntity {
  @ManyToOne(() => Campaign, (campaign) => campaign.participants)
  campaign: Campaign;

  @Column()
  name: string;

  @Column()
  email: string;
}

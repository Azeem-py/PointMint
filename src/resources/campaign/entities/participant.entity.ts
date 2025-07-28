import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { Column, Entity, ManyToMany, ManyToOne, OneToMany } from 'typeorm';
import { Campaign } from './campaign.entity';
import { Activity } from '../../reward/entities/activity.entity';

@Entity('Campaign Participants')
export class CampaignParticipant extends AbstractBaseEntity {
  @ManyToOne(() => Campaign, (campaign) => campaign.participants)
  campaign: Campaign;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ type: 'integer', default: 0 })
  balance: number;

  @OneToMany(() => Activity, (activity) => activity.participant)
  activities: Activity[];
}

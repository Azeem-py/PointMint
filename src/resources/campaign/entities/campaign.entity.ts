import { Business } from '../../business/entities/business.entity';
import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { Reward } from '../../reward/entities/reward.entity';
import {
  Column,
  Entity,
  ManyToMany,
  JoinTable,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Code } from '../../reward/entities/code.entity';
import { CampaignParticipant } from './participant.entity';

@Entity('Campaigns')
export class Campaign extends AbstractBaseEntity {
  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  instruction: string;

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  endDate: Date;

  @Column({ default: '#3b82f6' })
  primaryColor: string;

  @Column({ default: '#1e40af' })
  secondaryColor: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToMany(() => Reward, (reward) => reward.campaigns)
  @JoinTable()
  rewards: Reward[];

  @ManyToOne(() => Business, { cascade: false })
  @JoinColumn()
  business: Business;

  @OneToMany(() => Code, (code) => code.campaign)
  codes: Code[];

  @OneToMany(() => CampaignParticipant, (participant) => participant.campaign)
  participants: CampaignParticipant[];
}

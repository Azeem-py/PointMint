import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { Campaign } from '../../campaign/entities/campaign.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import { CodeType } from '../enum/code-type.enum';
import { Reward } from './reward.entity';
import { Staff } from '../../staff/entities/staff.entity';
import { Activity } from './activity.entity';

@Entity('Codes')
export class Code extends AbstractBaseEntity {
  @ManyToOne(() => Campaign, (campaign) => campaign.codes)
  campaign: Campaign;

  @Column({ type: 'enum', enum: CodeType })
  type: CodeType;

  @Column({ type: 'integer', nullable: true })
  points?: number;

  @ManyToOne(() => Reward, (reward) => reward.codes, { nullable: true })
  reward?: Reward;

  @Column({ type: 'integer' })
  maxUsage: number;

  @Column({ type: 'integer', default: 0 })
  usage: number;

  @Column({ type: 'varchar', length: 8, unique: true })
  code: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  expires: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => Staff, (staff) => staff.codes)
  staff: Staff;

  @OneToMany(() => Activity, (activity) => activity.code)
  activities: Activity[];
}

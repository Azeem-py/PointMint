import { AbstractBaseEntity } from 'src/database/entities/base.entity';
import { Business } from 'src/resources/business/entities/business.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import { Campaign } from 'src/resources/campaign/entities/campaign.entity';
import { Code } from './code.entity';

@Entity('Rewards')
export class Reward extends AbstractBaseEntity {
  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'integer' })
  requiredPoints: number;

  @ManyToOne(() => Business, { cascade: false })
  @JoinColumn()
  business: Business;

  @ManyToMany(() => Campaign, (campaign) => campaign.rewards)
  campaigns: Campaign[];

  @OneToMany(() => Code, (code) => code.reward)
  codes: Code[];
}

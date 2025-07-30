import { Staff } from '../../staff/entities/staff.entity';
import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Entity, OneToOne, Column, JoinColumn, OneToMany } from 'typeorm';
import { Reward } from '../../reward/entities/reward.entity';
import { Campaign } from '../../campaign/entities/campaign.entity';

@Entity('business')
export class Business extends AbstractBaseEntity {
  @Column()
  name: string;
  @OneToOne(() => User, { cascade: false })
  user: User;

  @OneToMany(() => Staff, (staff) => staff.business, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  staffs: Staff[];

  @OneToMany(() => Reward, (reward) => reward.business, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  rewards: Reward[];

  @OneToMany(() => Campaign, (campaign) => campaign.business, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  campaigns: Campaign[];
}

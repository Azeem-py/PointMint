import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { UserRole } from '../../../common/role.enum';
import { Business } from '../../business/entities/business.entity';
import { Staff } from '../../staff/entities/staff.entity';

@Entity('users')
export class User extends AbstractBaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @OneToOne(() => Business, (business) => business.user, {
    cascade: true,
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn()
  business?: Business | null;

  @OneToOne(() => Staff, (staff) => staff.user, {
    cascade: true,
    onDelete: 'CASCADE',
    nullable: true,
  })
  staff?: Staff | null;

  @Column({ select: false })
  password: string;
}

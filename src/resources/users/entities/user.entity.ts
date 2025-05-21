import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { UserRole } from '../../../common/role.enum';
import { APIKey } from '../../../resources/auth/entities/api-keys.entity';

@Entity('users')
export class User extends AbstractBaseEntity {
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  password: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @OneToOne(() => APIKey, (apikey) => apikey.user)
  @JoinColumn()
  APIKey: APIKey;
}

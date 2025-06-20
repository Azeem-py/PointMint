import { Column, Entity, OneToOne } from 'typeorm';
import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { User } from '../../../resources/users/entities/user.entity';

@Entity('API Keys')
export class APIKey extends AbstractBaseEntity {
  @OneToOne(() => User, (user) => user.APIKey, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  user: User;

  @Column()
  key: string;

  @Column({ default: false })
  revoke: boolean;
}

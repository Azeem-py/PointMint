import { AbstractBaseEntity } from 'src/database/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Entity, OneToOne, Column } from 'typeorm';

@Entity('business')
export class Business extends AbstractBaseEntity {
  @Column()
  name: string;
  @OneToOne(() => User, { cascade: false })
  user: User;
}

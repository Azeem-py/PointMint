import { Business } from '../../business/entities/business.entity';
import { AbstractBaseEntity } from '../../../database/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Code } from '../../reward/entities/code.entity';

@Entity('Staffs')
export class Staff extends AbstractBaseEntity {
  @OneToOne(() => User, (user) => user.staff, { cascade: false })
  @JoinColumn()
  user: User;

  @ManyToOne(() => Business, (business) => business.staffs, { cascade: false })
  @JoinColumn()
  business: Business;

  @Column({ type: 'varchar' })
  name: string;

  @OneToMany(() => Code, (code) => code.staff)
  codes: Code[];
}

// npx typeorm-ts-node-commonjs migration:generate src/migrations/AddStaff -d src/database/data-source.ts
// npx typeorm-ts-node-commonjs migration:run -d src/database/data-source.ts

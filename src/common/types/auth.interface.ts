import { UserRole } from '../role.enum';

export interface createTokenInterface {
  sub: string;
  entityId: string;
  email: string;
  role: UserRole;
}

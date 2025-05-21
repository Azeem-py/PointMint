import { createTokenInterface } from './auth.interface';

declare module 'express' {
  interface Request {
    user: createTokenInterface;
  }
}

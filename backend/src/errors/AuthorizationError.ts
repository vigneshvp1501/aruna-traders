import { AppError } from './AppError';

export class AuthorizationError extends AppError {
  constructor(message: string = 'Forbidden access') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

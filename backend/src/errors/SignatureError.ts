import { AppError } from './AppError';

export class SignatureError extends AppError {
  constructor(message = 'Invalid signature') {
    super(message, 400, 'SIGNATURE_ERROR');
  }
}

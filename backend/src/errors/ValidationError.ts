import { ZodError } from 'zod';
import { AppError } from './AppError';

export class ValidationError extends AppError {
  constructor(
    message: string,
    public readonly details: ZodError['errors'],
  ) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

import { AppError } from '../errors/AppError';
import { ValidationError } from '../errors/ValidationError';
import { SignatureError } from '../errors/SignatureError';
import { NotFoundError } from '../errors/NotFoundError';
import { InternalError } from '../errors/InternalError';

describe('AppError', () => {
  it('sets properties correctly', () => {
    const err = new AppError('something went wrong', 400, 'TEST_ERROR');
    expect(err.message).toBe('something went wrong');
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('TEST_ERROR');
    expect(err.isOperational).toBe(true);
    expect(err).toBeInstanceOf(Error);
  });
});

describe('ValidationError', () => {
  it('is a 400 operational error', () => {
    const err = new ValidationError('bad input', []);
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.isOperational).toBe(true);
    expect(err.details).toEqual([]);
  });
});

describe('SignatureError', () => {
  it('is a 400 operational error with default message', () => {
    const err = new SignatureError();
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('SIGNATURE_ERROR');
    expect(err.message).toBe('Invalid signature');
  });
});

describe('NotFoundError', () => {
  it('is a 404 operational error with default message', () => {
    const err = new NotFoundError();
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Resource not found');
  });

  it('accepts a custom message', () => {
    const err = new NotFoundError('Token not found: 0xabc');
    expect(err.message).toBe('Token not found: 0xabc');
  });
});

describe('InternalError', () => {
  it('is a 500 non-operational error', () => {
    const err = new InternalError();
    expect(err.statusCode).toBe(500);
    expect(err.code).toBe('INTERNAL_ERROR');
    expect(err.isOperational).toBe(false);
  });
});

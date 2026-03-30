import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../middleware/asyncHandler';

const mockReq = {} as Request;
const mockRes = {} as Response;

describe('asyncHandler', () => {
  it('calls next with error when async fn rejects', async () => {
    const error = new Error('async failure');
    const fn = async () => { throw error; };
    const next = jest.fn() as unknown as NextFunction;

    await asyncHandler(fn)(mockReq, mockRes, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('does not call next when async fn resolves', async () => {
    const fn = async () => {};
    const next = jest.fn() as unknown as NextFunction;

    await asyncHandler(fn)(mockReq, mockRes, next);

    expect(next).not.toHaveBeenCalled();
  });
});

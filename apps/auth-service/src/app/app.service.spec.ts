import { Test } from '@nestjs/testing';
import { AppService } from './app.service';

describe('AppService', () => {
  let service: AppService;

  beforeAll(async () => {
    const app = await Test.createTestingModule({
      providers: [AppService],
    }).compile();

    service = app.get<AppService>(AppService);
  });

  describe('handleData', () => {
    it('should return the handled data response with the received payload', () => {
      const mockPayload = { body: { user: 'test' }, query: { page: '1' } };

      expect(service.handleData(mockPayload)).toEqual({
        message: 'Auth service is running! handle Data',
        received: mockPayload,
      });
    });
  });
});

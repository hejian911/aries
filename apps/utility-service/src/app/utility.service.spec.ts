import { Test, TestingModule } from '@nestjs/testing';
import { UtilityService } from './utility.service';

describe('UtilityService', () => {
  let service: UtilityService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UtilityService],
    }).compile();

    service = module.get<UtilityService>(UtilityService);
  });

  it('should return health status', () => {
    const payload = { query: { ping: '1' } };
    expect(service.health(payload)).toEqual({
      status: 'ok',
      service: 'utility-service',
      message: 'Utility service is running!',
      received: payload,
    });
  });

  it('should return utility data response', () => {
    const payload = { body: { key: 'value' }, query: {} };
    expect(service.getData(payload)).toEqual({
      message: 'Utility service data handled successfully',
      received: payload,
    });
  });
});

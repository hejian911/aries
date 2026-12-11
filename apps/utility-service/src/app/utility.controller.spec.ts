import { Test, TestingModule } from '@nestjs/testing';
import { UtilityController } from './utility.controller';
import { UtilityService } from './utility.service';

describe('UtilityController', () => {
  let controller: UtilityController;
  let service: UtilityService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UtilityController],
      providers: [UtilityService],
    }).compile();

    controller = module.get<UtilityController>(UtilityController);
    service = module.get<UtilityService>(UtilityService);
  });

  it('should delegate health to UtilityService', () => {
    const spy = jest.spyOn(service, 'health');
    const payload = { query: { ping: '1' } };
    const result = controller.health(payload);

    expect(spy).toHaveBeenCalledWith(payload);
    expect(result).toMatchObject({
      status: 'ok',
      service: 'utility-service',
      message: 'Utility service is running!',
    });
  });

  it('should delegate getData to UtilityService', () => {
    const spy = jest.spyOn(service, 'getData');
    const payload = { body: { test: true }, query: {} };
    const result = controller.getData(payload);

    expect(spy).toHaveBeenCalledWith(payload);
    expect(result).toEqual({
      message: 'Utility service data handled successfully',
      received: payload,
    });
  });
});

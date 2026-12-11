import { All, Body, Controller, Get, Query, Req } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/public.decorator';
import { UtilityService } from './utility.service';

@ApiTags('Utility')
@Controller('utility')
export class UtilityController {
  constructor(private readonly utilityService: UtilityService) {}

  @Public()
  @SkipThrottle()
  @Get('health')
  @ApiOperation({
    summary: 'Utility service health check',
    description: 'Proxies a TCP health check to utility-service.',
  })
  health(@Query() query: Record<string, unknown>) {
    return this.utilityService.health({ query });
  }

  @Public()
  @All('data')
  @ApiOperation({
    summary: 'Proxy generic utility data request',
    description: 'Forwards request payload to utility-service over TCP.',
  })
  getData(
    @Body() body: unknown,
    @Query() query: Record<string, unknown>,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    return this.utilityService.getData({
      body,
      query,
      cookies: req.cookies,
    });
  }
}

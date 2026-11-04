import { Module } from '@nestjs/common';
import { AppController } from './auth.controller';
import { AppService } from './auth.service';
import { OtpRestrictionGuard } from '../guards/otp-restriction.guard';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, OtpRestrictionGuard],
})
export class BusinessModule { }

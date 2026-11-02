import { Module } from '@nestjs/common';
import { AppController } from './auth.controller';
import { AppService } from './app.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class BusinessModule { }

import { Controller, UseGuards } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppService } from './auth.service';
import { validationRegistrationData } from '../utils/auth.helper';
import { OtpRestrictionGuard } from '../guards/otp-restriction.guard';
import type { IUserRegistration } from '../utils/interface/IUserRegistration';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @MessagePattern({ cmd: 'handle_data' })
  handleData(
    @Payload()
    payload: {
      body: unknown;
      query: unknown;
      cookies?: Record<string, string>;
    },
  ) {
    return this.appService.handleData(payload);
  }

  @UseGuards(OtpRestrictionGuard)
  @MessagePattern({ cmd: 'user_registration' })
  userRegistration(@Payload() payload: IUserRegistration) {
    validationRegistrationData(payload?.body ?? payload, 'user');
    return this.appService.sendOtpForUserRegistration(payload);
  }

  @MessagePattern({ cmd: 'create_user' })
  createUser(@Payload() payload: IUserRegistration) {
    return this.appService.createUser(payload);
  }


  @MessagePattern({ cmd: 'create-seller' })
  createSeller(@Payload() payload: IUserRegistration) {
    return this.appService.createSeller(payload);
  }

  @MessagePattern({ cmd: 'login_user' })
  loginUser(@Payload() payload: IUserRegistration) {
    return this.appService.loginUser(payload);
  }

  @MessagePattern({ cmd: 'verify_login_otp' })
  verifyLoginOtp(@Payload() payload: IUserRegistration) {
    return this.appService.verifyLoginOtp(payload);
  }

  @UseGuards(OtpRestrictionGuard)
  @MessagePattern({ cmd: 'forgot_password' })
  forgotPassword(@Payload() payload: IUserRegistration) {
    return this.appService.userForgotPassword(payload);
  }

  @MessagePattern({ cmd: 'reset_password' })
  resetPassword(@Payload() payload: IUserRegistration) {
    return this.appService.resetUserPassword(payload);
  }

  @MessagePattern({ cmd: 'refresh_token' })
  refreshToken(@Payload() payload: IUserRegistration) {
    return this.appService.refreshToken(payload);
  }

  @MessagePattern({ cmd: 'get_current_user' })
  getCurrentUser(@Payload() payload: any) {
    return this.appService.getCurrentUser(payload);
  }
}

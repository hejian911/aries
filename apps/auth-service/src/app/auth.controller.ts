import { Controller, UseGuards } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_TCP_ROUTES, Role } from '@aries/contracts';
import { AppService } from './auth.service';
import { validationRegistrationData } from '../utils/auth.helper';
import { OtpRestrictionGuard } from '../guards/otp-restriction.guard';
import type { IUserRegistration } from '../utils/interface/IUserRegistration';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.HANDLE_DATA })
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
  @MessagePattern({ cmd: AUTH_TCP_ROUTES.USER_REGISTRATION })
  userRegistration(@Payload() payload: IUserRegistration) {
    validationRegistrationData(payload?.body ?? payload, Role.User);
    return this.appService.sendOtpForUserRegistration(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.CREATE_USER })
  createUser(@Payload() payload: IUserRegistration) {
    return this.appService.createUser(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.CREATE_SELLER })
  createSeller(@Payload() payload: IUserRegistration) {
    return this.appService.createSeller(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.CREATE_SHOP })
  createShop(@Payload() payload: any) {
    return this.appService.createShop(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.CREATE_STRIPE_CONNECT_ACCOUNT_LINK })
  createStripeConnectAccountLink(@Payload() payload: any) {
    return this.appService.createStripeConnectAccountLink(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.LOGIN_USER })
  loginUser(@Payload() payload: IUserRegistration) {
    return this.appService.loginUser(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.LOGIN_SELLER })
  loginSeller(@Payload() payload: IUserRegistration) {
    return this.appService.loginSeller(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.VERIFY_LOGIN_OTP })
  verifyLoginOtp(@Payload() payload: IUserRegistration) {
    return this.appService.verifyLoginOtp(payload);
  }

  @UseGuards(OtpRestrictionGuard)
  @MessagePattern({ cmd: AUTH_TCP_ROUTES.FORGOT_PASSWORD })
  forgotPassword(@Payload() payload: IUserRegistration) {
    return this.appService.userForgotPassword(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.RESET_PASSWORD })
  resetPassword(@Payload() payload: IUserRegistration) {
    return this.appService.resetUserPassword(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.REFRESH_TOKEN })
  refreshToken(@Payload() payload: IUserRegistration) {
    return this.appService.refreshToken(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.GET_CURRENT_USER })
  getCurrentUser(@Payload() payload: any) {
    return this.appService.getCurrentUser(payload);
  }

  @MessagePattern({ cmd: AUTH_TCP_ROUTES.GET_CURRENT_SELLER })
  getCurrentSeller(@Payload() payload: any) {
    return this.appService.getCurrentSeller(payload);
  }
}

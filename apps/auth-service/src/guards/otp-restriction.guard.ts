import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { checkOtpRestrictions } from '../utils/auth.helper';

@Injectable()
export class OtpRestrictionGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const payload = context.switchToRpc().getData();
    const data = payload?.body ?? payload;
    const email = data?.email;

    if (email && typeof email === 'string') {
      await checkOtpRestrictions(email);
    }

    return true;
  }
}

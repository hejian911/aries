// dynamic-throttler.guard.ts
import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class DynamicThrottlerGuard extends ThrottlerGuard {
    protected override async getTracker(req: Record<string, any>): Promise<string> {
        // Track by user ID if logged in, otherwise by IP
        return req.user?.id ? req.user.id : req.ip;
    }

    protected override async handleRequest(requestProps: any): Promise<boolean> {
        const { context } = requestProps;
        const req = context.switchToHttp().getRequest();

        // Dynamically override the limit before passing it to the base guard
        const customLimit = req.user ? 1000 : 100;

        return super.handleRequest({
            ...requestProps,
            limit: customLimit,
            message: { error: `Too many requests. Please try again later.` },
            standarHeaders: true,
            legactHeaders: true,
            keyGenerator: () => req.ip,
        });
    }
}
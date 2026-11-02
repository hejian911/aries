/* import type {
    NodeRequest as Request,
    NodeResponse as Response,
} from '@nestjs/platform-node';
import { AppError } from './index';

export const errorMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    _next: (err?: unknown) => void,
) => {
    if (err instanceof AppError) {
        console.log(`Error ${req.method} ${req.url} = ${err.message}`);
        return res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
            ...(err.details && { details: err.details }),
        });
    }
    console.log('Unhandled error', err);
    return res.status(500).json({
        error: 'Something went wrong, please try again!',
    });
}; */
// packages/error-handler/error-middleware.ts
import { ArgumentsHost, Catch, RpcExceptionFilter } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { AppError } from './index.js';
@Catch()
export class TcpErrorFilter implements RpcExceptionFilter {
    catch(err: Error, host: ArgumentsHost): Observable<any> {
        const rpcContext = host.switchToRpc();
        const pattern = rpcContext.getContext(); // e.g. '{"cmd":"handle_data"}'
        if (err instanceof AppError) {
            console.log(`TCP Error [${pattern}] = ${err.message}`);
            return throwError(() => ({
                status: 'error',
                statusCode: err.statusCode,
                message: err.message,
                ...(err.details && { details: err.details }),
            }));
        }
        console.log('Unhandled TCP error', err);
        return throwError(() => ({
            status: 'error',
            statusCode: 500,
            error: 'Something went wrong, please try again!',
        }));
    }
}
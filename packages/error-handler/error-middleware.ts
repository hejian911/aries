import { ArgumentsHost, Catch, RpcExceptionFilter } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';
import { AppError } from './index.js';

@Catch()
export class TcpErrorFilter implements RpcExceptionFilter {
    catch(err: Error, host: ArgumentsHost): Observable<any> {
        const rpcContext = host.switchToRpc();
        const ctx = rpcContext.getContext();
        const pattern =
            typeof ctx?.getPattern === 'function' ? ctx.getPattern() : ctx;

        if (err instanceof AppError) {
            console.log(`TCP Error [${pattern}] = ${err.message}`);
            return throwError(() => ({
                status: 'error',
                statusCode: err.statusCode,
                message: err.message,
                ...(err.details && { details: err.details }),
            }));
        }

        if (err instanceof RpcException) {
            const rpcErr = err.getError();
            if (rpcErr instanceof AppError) {
                console.log(`TCP Error [${pattern}] = ${rpcErr.message}`);
                return throwError(() => ({
                    status: 'error',
                    statusCode: rpcErr.statusCode,
                    message: rpcErr.message,
                    ...(rpcErr.details && { details: rpcErr.details }),
                }));
            }
            const message =
                typeof rpcErr === 'string'
                    ? rpcErr
                    : (rpcErr as Record<string, any>)?.message || err.message;
            const statusCode =
                typeof rpcErr === 'object' && rpcErr !== null && 'statusCode' in rpcErr
                    ? Number((rpcErr as Record<string, any>).statusCode)
                    : message === 'Forbidden resource'
                      ? 403
                      : 400;
            console.log(`TCP RpcException [${pattern}] = ${message}`);
            return throwError(() => ({
                status: 'error',
                statusCode,
                message,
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

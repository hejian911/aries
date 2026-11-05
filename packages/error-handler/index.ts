export class AppError extends Error {
    public readonly statusCode: number;
    public readonly isOperional: boolean;
    public readonly details: any;

    constructor(message: string, statusCode: number, isOperational = true, details?: any) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);
        this.statusCode = statusCode;
        this.isOperional = isOperational;
        this.details = details;
        Error.captureStackTrace(this);
    }
}

export class NotFoundError extends AppError {
    constructor(message = "Resources not found") { super(message, 404); }
}

export class ValidationError extends AppError {
    constructor(message = "Invalid request data", details?: any) {
        super(message, 400, true, details);
    }
}

export class AuthenticError extends AppError {
    constructor(message = "Unauthorized", details?: any) {
        super(message, 401, true, details);
    }
}

export class ForbiddenError extends AppError {
    constructor(message = "Forbidden Access", details?: any) {
        super(message, 403, true, details);
    }
}


export class DatabaseError extends AppError {
    constructor(message = "Database Connection Error", details?: any) {
        super(message, 500, true, details);
    }
}

export class RateLimitError extends AppError {
    constructor(message = "Too many request, please trt again later", details?: any) {
        super(message, 429, true, details);
    }
}

export * from './error-middleware.js';

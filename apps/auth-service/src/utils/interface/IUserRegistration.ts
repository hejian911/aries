import { ICookieResponse } from "./ICookieReponse";

export interface IUserRegistration {
    body?: {
        name?: string;
        email?: string;
        password?: string;
        newPassword?: string;
        otp?: string;
        refreshToken?: string;
        [key: string]: unknown;
    };
    query?: unknown;
    cookies?: Record<string, string>;
    res?: ICookieResponse;
    [key: string]: unknown;
}
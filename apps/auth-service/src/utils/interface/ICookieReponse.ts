export interface ICookieResponse {
    cookie: (
        name: string,
        value: string,
        options?: {
            httpOnly?: boolean;
            secure?: boolean;
            sameSite?: boolean | 'lax' | 'strict' | 'none';
            maxAge?: number;
            path?: string;
        },
    ) => unknown;
}
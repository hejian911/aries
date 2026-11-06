import { ICookieResponse } from "../interface/ICookieReponse";
export const setCookies = (
    res: ICookieResponse,
    name: string,
    value: string,
) => {
    res.cookie(name, value, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};
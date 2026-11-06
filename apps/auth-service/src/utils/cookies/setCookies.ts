

export interface CookieResponse {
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

export const setCookies = (
  res: CookieResponse,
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
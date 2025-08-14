export interface JwtUser {
  sub: string;
  email: string;
  type: 'user' | 'admin';
  iat: number;
  exp: number;
}

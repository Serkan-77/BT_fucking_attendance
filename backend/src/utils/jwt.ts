import jwt from 'jsonwebtoken';

export interface JwtPayload {
  userId: string;
  role: 'TEACHER' | 'STUDENT';
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export const signAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
};


import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'rahasia-super-aman-123'
);

export interface SessionUser {
  id: number;
  role: 'penyewa' | 'petugas' | 'admin';
  username: string;
}

export async function getSessionUser(): Promise<SessionUser> {
  const token = (await cookies()).get('session')?.value;
  if (!token) throw new Error('Sesi login tidak ditemukan');
  
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as unknown as SessionUser;
  } catch {
    throw new Error('Sesi login tidak valid atau kedaluwarsa');
  }
}
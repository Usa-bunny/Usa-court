import { EncryptJWT, jwtDecrypt } from 'jose';
import { createHash } from 'crypto';

const secret = process.env.QR_SECRET || process.env.JWT_SECRET || 'rahasia-qr-usa-court-123';
const SECRET_KEY = new Uint8Array(createHash('sha256').update(secret).digest());

const ALGORITHM = 'dir';
const ENCRYPTION = 'A256GCM';

export async function encryptQrPayload(bookingId: number, tanggal: string): Promise<string> {
  return await new EncryptJWT({ bookingId, tanggal })
    .setProtectedHeader({ alg: ALGORITHM, enc: ENCRYPTION })
    .setIssuedAt()
    .setExpirationTime('30d')
    .encrypt(SECRET_KEY);
}

export async function decryptQrPayload(token: string): Promise<{ bookingId: number; tanggal: string }> {
  try {
    const { payload } = await jwtDecrypt(token, SECRET_KEY, {
      contentEncryptionAlgorithms: [ENCRYPTION],
      keyManagementAlgorithms: [ALGORITHM],
    });
    return payload as { bookingId: number; tanggal: string };
  } catch (error) {
    throw new Error('QR Code tidak valid atau sudah kedaluwarsa.');
  }
}
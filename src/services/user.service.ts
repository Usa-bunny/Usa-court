import { db } from '@/db';
import { auditLog, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './auth.service';

export async function getUsers() {
  return await db.select({
    id: users.id, 
    nama: users.nama, 
    username: users.username, 
    role: users.role, 
    no_hp: users.no_hp
  }).from(users);
}

export async function createUser(data: typeof users.$inferInsert) {
  const hashedPassword = await hashPassword(data.password);
  await db.insert(users).values({ ...data, password: hashedPassword });
}

export async function updateUser(id: number, data: Partial<typeof users.$inferInsert>) {
  const updateData = { ...data };
  if (updateData.password) {
    updateData.password = await hashPassword(updateData.password);
  }
  await db.update(users).set(updateData).where(eq(users.id, id));
}

export async function deleteUser(id: number) {
  await db.delete(auditLog).where(eq(auditLog.user_id, id));
  await db.delete(users).where(eq(users.id, id));
}
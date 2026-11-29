"use server";

import { db } from "@/db";
import { auditLog } from "@/db/schema";
import {
  findUserByUsername,
  verifyPassword,
  hashPassword,
  createUser,
} from "@/services/auth.service";
import { cookies } from "next/headers";
import { SignJWT } from "jose";
import { redirect } from "next/navigation";
import { ActionResponse } from "@/types/api";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "rahasia-super-aman-123",
);

export async function loginAction(
  formData: FormData,
): Promise<ActionResponse<{ role: string }>> {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  if (!username || !password)
    return { success: false, error: "Username dan password wajib diisi" };

  try {
    const user = await findUserByUsername(username);
    if (!user) return { success: false, error: "User tidak ditemukan" };

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) return { success: false, error: "Password salah" };

    const token = await new SignJWT({
      id: user.id,
      role: user.role,
      username: user.username,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1d")
      .sign(SECRET_KEY);

    (await cookies()).set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    await db.insert(auditLog).values({ user_id: user.id, aksi: "login" });

    return { success: true, data: { role: user.role } };
  } catch {
    return { success: false, error: "Terjadi kesalahan sistem saat login" };
  }
}

export async function registerAction(
  formData: FormData,
): Promise<ActionResponse<null>> {
  const nama = formData.get("nama") as string;
  const username = formData.get("username") as string;
  const no_hp = formData.get("no_hp") as string;
  const password = formData.get("password") as string;
  const confirm_password = formData.get("confirm_password") as string;

  if (!nama || !username || !password || !confirm_password) {
    return { success: false, error: "Semua kolom wajib diisi" };
  }

  if (password !== confirm_password) {
    return { success: false, error: "Konfirmasi password tidak cocok" };
  }

  try {
    const existingUser = await findUserByUsername(username);
    if (existingUser)
      return { success: false, error: "Username sudah terdaftar" };

    const hashedPassword = await hashPassword(password);
    await createUser({
      nama,
      username,
      password: hashedPassword,
      role: "penyewa",
      no_hp,
    });

    return { success: true, data: null };
  } catch {
    return { success: false, error: "Terjadi kesalahan sistem saat mendaftar" };
  }
}

export async function logoutAction() {
  (await cookies()).delete("session");
  redirect("/login");
}

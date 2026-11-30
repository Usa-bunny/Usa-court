'use server';

import { db } from '@/db';
import { auditLog } from '@/db/schema';
import { getSessionUser } from '@/lib/session';
import { getRekapPendapatan, getAuditLogsPaginated } from '@/services/admin.service';
import { ActionResponse } from '@/types/api';

export async function getRekapPendapatanAction(startDate: string, endDate: string) {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };
    
    const data = await getRekapPendapatan(startDate, endDate);
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil rekap' };
  }
}

export async function getAuditLogsPaginatedAction(params: { page: number; limit: number }) {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };

    const data = await getAuditLogsPaginated(params.page, params.limit);
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil audit log' };
  }
}

export async function logExportAction(): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    await db.insert(auditLog).values({ user_id: user.id, aksi: 'ekspor' });
    return { success: true, data: null };
  } catch {
    return { success: false, error: 'Gagal mencatat log ekspor' };
  }
}
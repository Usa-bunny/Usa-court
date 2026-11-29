'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function setLayoutPreference(layout: 'sidebar' | 'navbar') {
  (await cookies()).set('layout_pref', layout, {
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // Berlaku 30 hari
  });
  // Revalidate agar layout langsung berubah tanpa refresh manual
  revalidatePath('/', 'layout'); 
}
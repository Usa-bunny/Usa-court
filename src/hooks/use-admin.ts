import { useQuery, useMutation } from '@tanstack/react-query';
import { getRekapPendapatanAction, getAuditLogsPaginatedAction, logExportAction } from '@/actions/admin.action';

export function useRekapPendapatan(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['rekap-pendapatan', startDate, endDate],
    queryFn: () => getRekapPendapatanAction(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}

export function useAuditLogs(page: number, limit: number) {
  return useQuery({
    queryKey: ['audit-logs', page, limit],
    queryFn: () => getAuditLogsPaginatedAction({ page, limit }),
  });
}

export function useLogExport() {
  return useMutation({
    mutationFn: logExportAction,
  });
}
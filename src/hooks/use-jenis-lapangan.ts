import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJenisWithCountAction, createJenisAction, updateJenisAction, deleteJenisAction } from '@/actions/jenis-lapangan.action';
import { ActionResponse } from '@/types/api';

export function useJenisWithCount() {
  return useQuery({ queryKey: ['jenis-lapangan'], queryFn: getJenisWithCountAction });
}

export function useCreateJenis() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, string>({
    mutationFn: createJenisAction,
    onSuccess: (res) => { if (res.success) qc.invalidateQueries({ queryKey: ['jenis-lapangan'] }); },
  });
}

export function useUpdateJenis() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, { id: number; nama: string }>({
    mutationFn: ({ id, nama }) => updateJenisAction(id, nama),
    onSuccess: (res) => { if (res.success) qc.invalidateQueries({ queryKey: ['jenis-lapangan'] }); },
  });
}

export function useDeleteJenis() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, number>({
    mutationFn: deleteJenisAction,
    onSuccess: (res) => { if (res.success) qc.invalidateQueries({ queryKey: ['jenis-lapangan'] }); },
  });
}
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJenisWithCountAction, createJenisAction, updateJenisAction, deleteJenisAction } from '@/actions/jenis-lapangan.action';

export function useJenisWithCount() {
  return useQuery({ queryKey: ['jenis-lapangan'], queryFn: getJenisWithCountAction });
}

export function useCreateJenis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createJenisAction,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jenis-lapangan'] }),
  });
}

export function useUpdateJenis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nama }: { id: number, nama: string }) => updateJenisAction(id, nama),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jenis-lapangan'] }),
  });
}

export function useDeleteJenis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteJenisAction,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jenis-lapangan'] }),
  });
}
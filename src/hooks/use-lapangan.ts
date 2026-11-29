import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getLapanganAction, 
  getJenisLapanganAction, 
  createLapanganAction, 
  deleteLapanganAction 
} from '@/actions/lapangan.action';

export function useLapangan() {
  return useQuery({ queryKey: ['lapangan'], queryFn: getLapanganAction });
}

export function useJenisLapangan() {
  return useQuery({ queryKey: ['jenis-lapangan'], queryFn: getJenisLapanganAction });
}

export function useCreateLapangan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLapanganAction,
    onSuccess: (data) => {
      if (data.success) queryClient.invalidateQueries({ queryKey: ['lapangan'] });
    },
  });
}

export function useDeleteLapangan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteLapanganAction,
    onSuccess: (data) => {
      if (data.success) queryClient.invalidateQueries({ queryKey: ['lapangan'] });
    },
  });
}
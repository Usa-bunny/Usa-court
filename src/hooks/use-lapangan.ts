import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getLapanganAction,
  getAllLapanganAktifAction,
  createLapanganAction,
  deleteLapanganAction,
  updateLapanganAction,
} from "@/actions/lapangan.action";
import { ActionResponse } from "@/types/api";

export function useLapangan() {
  return useQuery({ queryKey: ["lapangan"], queryFn: getLapanganAction });
}

export function useAllLapanganAktif() {
  return useQuery({
    queryKey: ["lapangan-aktif"],
    queryFn: getAllLapanganAktifAction,
  });
}

export function useCreateLapangan() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, FormData>({
    mutationFn: createLapanganAction,
    onSuccess: (res) => {
      if (res.success) qc.invalidateQueries({ queryKey: ["lapangan"] });
    },
  });
}

export function useUpdateLapangan() {
  const queryClient = useQueryClient();
  return useMutation<
    ActionResponse<null>,
    Error,
    { id: number; formData: FormData }
  >({
    mutationFn: ({ id, formData }) => updateLapanganAction(id, formData),
    onSuccess: (res) => {
      if (res.success)
        queryClient.invalidateQueries({ queryKey: ["lapangan"] });
    },
  });
}

export function useDeleteLapangan() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, number>({
    mutationFn: deleteLapanganAction,
    onSuccess: (res) => {
      if (res.success) qc.invalidateQueries({ queryKey: ["lapangan"] });
    },
  });
}

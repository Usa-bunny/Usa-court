import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createBookingAction,
  getBookingsPaginatedAction,
  updateBookingStatusAction,
  getMyBookingsAction,
  cancelBookingAction,
  getPenyewaListAction,
  createBookingByPetugasAction,
} from "@/actions/booking.action";
import { ActionResponse } from "@/types/api";

export function useBookings(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  tanggal?: string;
}) {
  return useQuery({
    queryKey: ["bookings", params],
    queryFn: () => getBookingsPaginatedAction(params),
  });
}

export function useMyBookings() {
  return useQuery({
    queryKey: ["my-bookings"],
    queryFn: getMyBookingsAction,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation<
    ActionResponse<{ bookingId: number; total: number }>,
    Error,
    Parameters<typeof createBookingAction>[0]
  >({
    mutationFn: createBookingAction,
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
        queryClient.invalidateQueries({ queryKey: ["jadwal-terisi"] });
      }
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation<ActionResponse<null>, Error, number>({
    mutationFn: cancelBookingAction,
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
        queryClient.invalidateQueries({ queryKey: ["jadwal-terisi"] });
      }
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation<
    ActionResponse<null>,
    Error,
    {
      id: number;
      status: "dibayar" | "datang" | "tidak_datang" | "selesai" | "dibatalkan";
    }
  >({
    mutationFn: ({ id, status }) => updateBookingStatusAction(id, status),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["bookings"] });
        queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      }
    },
  });
}

export function usePenyewaList() {
  return useQuery({
    queryKey: ["penyewa-list"],
    queryFn: getPenyewaListAction,
  });
}

export function useCreateBookingByPetugas() {
  const queryClient = useQueryClient();
  return useMutation<
    ActionResponse<{ bookingId: number; total: number }>,
    Error,
    Parameters<typeof createBookingByPetugasAction>[0]
  >({
    mutationFn: createBookingByPetugasAction,
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["bookings"] });
        queryClient.invalidateQueries({ queryKey: ["jadwal-terisi"] });
      }
    },
  });
}

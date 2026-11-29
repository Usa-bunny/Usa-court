import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  createBookingAction, getBookingsPaginatedAction, updateBookingStatusAction, 
  getMyBookingsAction, cancelBookingAction, 
  getPenyewaListAction,
  createBookingByPetugasAction
} from '@/actions/booking.action';

export function useBookings(params: { page: number; limit: number; search?: string; status?: string; tanggal?: string }) {
  return useQuery({ queryKey: ['bookings', params], queryFn: () => getBookingsPaginatedAction(params) });
}
export function useMyBookings() {
  return useQuery({ queryKey: ['my-bookings'], queryFn: getMyBookingsAction });
}
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBookingAction,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
        queryClient.invalidateQueries({ queryKey: ['jadwal-terisi'] });
      }
    },
  });
}
export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelBookingAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['jadwal-terisi'] });
    },
  });
}
export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, userId }: { id: number; status: 'dibayar' | 'dibatalkan' | 'selesai'; userId: number }) =>
      updateBookingStatusAction(id, status, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function usePenyewaList() {
  return useQuery({
    queryKey: ['penyewa-list'],
    queryFn: getPenyewaListAction,
  });
}

export function useCreateBookingByPetugas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBookingByPetugasAction,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        queryClient.invalidateQueries({ queryKey: ['jadwal-terisi'] });
      }
    },
  });
}
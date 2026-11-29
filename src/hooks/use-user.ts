import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsersAction, createUserAction, updateUserAction, deleteUserAction } from '@/actions/user.action';

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: getUsersAction });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createUserAction, onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({ 
    mutationFn: ({ id, formData }: { id: number, formData: FormData }) => updateUserAction(id, formData), 
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) 
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteUserAction, onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) });
}
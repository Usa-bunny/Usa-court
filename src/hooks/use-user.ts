import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsersAction, createUserAction, updateUserAction, deleteUserAction } from '@/actions/user.action';
import { ActionResponse } from '@/types/api';

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: getUsersAction });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, FormData>({ 
    mutationFn: createUserAction, 
    onSuccess: (res) => { if (res.success) qc.invalidateQueries({ queryKey: ['users'] }); }
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, { id: number, formData: FormData }>({ 
    mutationFn: ({ id, formData }) => updateUserAction(id, formData), 
    onSuccess: (res) => { if (res.success) qc.invalidateQueries({ queryKey: ['users'] }); } 
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation<ActionResponse<null>, Error, number>({ 
    mutationFn: deleteUserAction, 
    onSuccess: (res) => { if (res.success) qc.invalidateQueries({ queryKey: ['users'] }); } 
  });
}
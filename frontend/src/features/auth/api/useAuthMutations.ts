import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '../model/authStore';
import { authApi } from './authApi';

export function useLogin() {
  const signIn = useAuthStore((state) => state.signIn);
  return useMutation({
    mutationFn: authApi.login,
    // Data logic lives here; UI reactions (navigation, form errors) stay in the component.
    onSuccess: signIn,
  });
}

export function useRegister() {
  return useMutation({ mutationFn: authApi.register });
}
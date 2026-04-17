import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import type { User } from '@/types';

interface AuthPayload {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export function useLogin() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: async (credentials: LoginInput) => {
      const response = await api.post<{ data: AuthPayload }>(
        API_ENDPOINTS.LOGIN,
        credentials
      );
      return response.data.data;
    },
    onSuccess: (data) => {
      login(data.accessToken, data.refreshToken, data.user);
      toast.success(`Bienvenido, ${data.user.name}!`);
      navigate('/');
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      toast.error(err.response?.data?.error || 'Credenciales inválidas');
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      const response = await api.post<{ data: AuthPayload }>(
        API_ENDPOINTS.REGISTER,
        data
      );
      return response.data.data;
    },
    onSuccess: (data) => {
      login(data.accessToken, data.refreshToken, data.user);
      toast.success('Cuenta creada');
      navigate('/');
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      toast.error(err.response?.data?.error || 'Error al crear cuenta');
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const clearCart = useCartStore((state) => state.clearCart);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.post(API_ENDPOINTS.LOGOUT);
    },
    onSettled: () => {
      logout();
      clearCart();
      queryClient.clear();
      toast.success('Sesión cerrada');
      navigate('/login');
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => {
      await api.post(API_ENDPOINTS.FORGOT_PASSWORD, { email });
    },
    onSuccess: () => {
      toast.success('Si el email existe, recibirás instrucciones');
    },
    onError: () => {
      toast.error('Error al enviar el email');
    },
  });
}

export function useResetPassword() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async ({ token, password }: { token: string; password: string }) => {
      await api.post(API_ENDPOINTS.RESET_PASSWORD, { token, password });
    },
    onSuccess: () => {
      toast.success('Contraseña actualizada');
      navigate('/login');
    },
    onError: () => {
      toast.error('El enlace expiró o es inválido');
    },
  });
}

export function useUpdateProfile() {
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation({
    mutationFn: async (data: { name?: string; phone?: string; avatar?: string }) => {
      const response = await api.put(API_ENDPOINTS.PROFILE, data);
      return response.data.data as User;
    },
    onSuccess: (data) => {
      setUser(data);
      toast.success('Perfil actualizado');
    },
    onError: () => {
      toast.error('Error al actualizar');
    },
  });
}

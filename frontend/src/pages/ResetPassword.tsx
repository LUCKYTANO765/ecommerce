import { Navigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useResetPassword } from '@/hooks/useAuth';
import { resetPasswordSchema, type ResetPasswordFormData } from '@/lib/validators';

export default function ResetPassword() {
  const [sp] = useSearchParams();
  const token = sp.get('token');
  const reset = useResetPassword();
  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  if (!token) return <Navigate to="/forgot-password" replace />;

  return (
    <>
      <Helmet><title>Nueva contraseña</title></Helmet>
      <h1 className="text-2xl font-bold">Nueva contraseña</h1>
      <p className="mt-1 text-sm text-slate-500">Elegí una contraseña segura</p>

      <form onSubmit={handleSubmit((d) => reset.mutate({ token, password: d.password }))} className="mt-6 space-y-4">
        <Input
          label="Contraseña"
          type="password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirmar contraseña"
          type="password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button fullWidth size="lg" loading={reset.isPending}>Actualizar contraseña</Button>
      </form>
    </>
  );
}

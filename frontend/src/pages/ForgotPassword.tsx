import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useForgotPassword } from '@/hooks/useAuth';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validators';

export default function ForgotPassword() {
  const forgot = useForgotPassword();
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  return (
    <>
      <Helmet><title>Recuperar contraseña</title></Helmet>
      <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
      <p className="mt-1 text-sm text-slate-500">Te enviaremos instrucciones por email</p>

      <form onSubmit={handleSubmit((d) => forgot.mutate(d.email))} className="mt-6 space-y-4">
        <Input
          label="Email"
          type="email"
          icon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <Button fullWidth size="lg" loading={forgot.isPending}>Enviar instrucciones</Button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-primary-600 hover:underline">← Volver al login</Link>
      </p>
    </>
  );
}

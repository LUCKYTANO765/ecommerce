import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLogin } from '@/hooks/useAuth';
import { loginSchema, type LoginFormData } from '@/lib/validators';

export default function Login() {
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  return (
    <>
      <Helmet><title>Iniciar sesión — Ecommerce</title></Helmet>
      <h1 className="text-2xl font-bold">Bienvenido de nuevo</h1>
      <p className="mt-1 text-sm text-slate-500">Ingresá tus datos para continuar</p>

      <form onSubmit={handleSubmit((d) => login.mutate(d))} className="mt-6 space-y-4">
        <Input
          label="Email"
          type="email"
          icon={<Mail className="h-4 w-4" />}
          placeholder="tu@email.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Contraseña"
          type="password"
          icon={<Lock className="h-4 w-4" />}
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <Button fullWidth size="lg" loading={login.isPending}>Ingresar</Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿No tenés cuenta?{' '}
        <Link to="/register" className="text-primary-600 font-semibold hover:underline">
          Registrate
        </Link>
      </p>

      <div className="mt-6 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3 text-xs text-slate-600 dark:text-slate-400">
        <p className="font-semibold mb-1">Cuentas demo:</p>
        <p>Admin: admin@test.com / admin123</p>
        <p>Cliente: client@test.com / client123</p>
      </div>
    </>
  );
}

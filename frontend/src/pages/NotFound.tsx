import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <>
      <Helmet><title>404 — No encontrado</title></Helmet>
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="text-8xl font-black text-primary-600">404</div>
        <h1 className="mt-4 text-2xl font-bold">Página no encontrada</h1>
        <p className="mt-2 text-slate-500">La página que buscás no existe o fue movida.</p>
        <Link to="/" className="mt-6">
          <Button><Home className="h-4 w-4" /> Ir al inicio</Button>
        </Link>
      </div>
    </>
  );
}

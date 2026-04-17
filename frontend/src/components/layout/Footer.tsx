import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white font-black">E</div>
              <span className="text-lg font-bold">Ecommerce</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Tu tienda online profesional. Calidad, rapidez y los mejores precios.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="rounded-lg p-2 bg-white dark:bg-slate-900 hover:bg-primary-50 dark:hover:bg-primary-900/30"><Facebook className="h-4 w-4" /></a>
              <a href="#" className="rounded-lg p-2 bg-white dark:bg-slate-900 hover:bg-primary-50 dark:hover:bg-primary-900/30"><Instagram className="h-4 w-4" /></a>
              <a href="#" className="rounded-lg p-2 bg-white dark:bg-slate-900 hover:bg-primary-50 dark:hover:bg-primary-900/30"><Twitter className="h-4 w-4" /></a>
              <a href="#" className="rounded-lg p-2 bg-white dark:bg-slate-900 hover:bg-primary-50 dark:hover:bg-primary-900/30"><Mail className="h-4 w-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-3 text-sm">Tienda</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/productos" className="hover:text-primary-600">Productos</Link></li>
              <li><Link to="/categorias" className="hover:text-primary-600">Categorías</Link></li>
              <li><Link to="/ofertas" className="hover:text-primary-600">Ofertas</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-3 text-sm">Cuenta</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/cuenta" className="hover:text-primary-600">Mi cuenta</Link></li>
              <li><Link to="/cuenta/pedidos" className="hover:text-primary-600">Mis pedidos</Link></li>
              <li><Link to="/cuenta/favoritos" className="hover:text-primary-600">Favoritos</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-3 text-sm">Soporte</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><a href="#" className="hover:text-primary-600">FAQs</a></li>
              <li><a href="#" className="hover:text-primary-600">Contacto</a></li>
              <li><a href="#" className="hover:text-primary-600">Términos</a></li>
              <li><a href="#" className="hover:text-primary-600">Privacidad</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Ecommerce. Todos los derechos reservados.</p>
          <p>Hecho con ♥ en Argentina</p>
        </div>
      </div>
    </footer>
  );
}

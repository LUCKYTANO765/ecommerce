import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingCart, User, Heart, Menu, X, Package, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useLogout } from '@/hooks/useAuth';
import { SearchBar } from '@/components/ui/SearchBar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { CartDrawer } from './CartDrawer';

export function Navbar() {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const isAuth = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const user = useAuthStore((s) => s.user);
  const totalItems = useCartStore((s) => s.totalItems);
  const logout = useLogout();

  const navLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/productos', label: 'Productos' },
    { to: '/categorias', label: 'Categorías' },
    { to: '/ofertas', label: 'Ofertas' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button className="lg:hidden" onClick={() => setMenuOpen(true)}>
                <Menu className="h-6 w-6" />
              </button>
              <Link to="/" className="flex items-center gap-2 text-xl font-bold">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white font-black">
                  E
                </div>
                <span className="hidden sm:block">Ecommerce</span>
              </Link>
            </div>

            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `text-sm font-medium transition hover:text-primary-600 ${
                      isActive ? 'text-primary-600' : 'text-slate-700 dark:text-slate-300'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden md:block flex-1 max-w-md">
              <SearchBar />
            </div>

            <div className="flex items-center gap-1">
              <ThemeToggle />
              {isAuth && (
                <Link to="/cuenta/favoritos" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <Heart className="h-5 w-5" />
                </Link>
              )}
              <button
                onClick={() => setCartOpen(true)}
                className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </button>

              {isAuth ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenu((v) => !v)}
                    className="flex items-center gap-2 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div className="h-7 w-7 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold">
                      {user?.name.charAt(0).toUpperCase()}
                    </div>
                  </button>
                  {userMenu && (
                    <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-2">
                      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800">
                        <p className="text-sm font-semibold truncate">{user?.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      </div>
                      <Link to="/cuenta" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                        <User className="h-4 w-4" /> Mi cuenta
                      </Link>
                      <Link to="/cuenta/pedidos" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Package className="h-4 w-4" /> Mis pedidos
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                          <LayoutDashboard className="h-4 w-4" /> Panel admin
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setUserMenu(false);
                          logout.mutate();
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-sm w-full text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-red-600"
                      >
                        <LogOut className="h-4 w-4" /> Cerrar sesión
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <User className="h-5 w-5" />
                </Link>
              )}
            </div>
          </div>

          <div className="md:hidden pb-3">
            <SearchBar />
          </div>
        </div>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-80 bg-white dark:bg-slate-900 p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-bold">Menú</span>
                <button onClick={() => setMenuOpen(false)}><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex flex-col gap-1">
                {navLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2 font-medium ${
                        isActive ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

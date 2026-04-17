import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Truck, ShieldCheck, CreditCard, RefreshCcw, ArrowRight, Flame } from 'lucide-react';
import { useFeaturedProducts, useBestSellers } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useBanners } from '@/hooks/useBanners';
import { ProductGrid } from '@/components/ui/ProductGrid';
import { CountdownTimer } from '@/components/ui/CountdownTimer';
import { Button } from '@/components/ui/Button';
import { getImageUrl } from '@/lib/utils';

export default function Home() {
  const { data: featured, isLoading: loadingFeatured } = useFeaturedProducts();
  const { data: bestSellers, isLoading: loadingBest } = useBestSellers();
  const { data: categories } = useCategories();
  const { data: banners } = useBanners();

  const dealEnd = new Date(Date.now() + 1000 * 60 * 60 * 24 * 2);

  return (
    <>
      <Helmet>
        <title>Ecommerce — Tu tienda online</title>
        <meta name="description" content="Descubrí productos destacados, ofertas y pagos por QR." />
      </Helmet>

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <span className="inline-block rounded-full bg-white/20 backdrop-blur px-4 py-1 text-xs font-semibold uppercase tracking-wider">
                Nueva colección
              </span>
              <h1 className="mt-4 text-4xl md:text-6xl font-black leading-tight">
                Comprá más, <br /> pagá menos
              </h1>
              <p className="mt-4 text-lg text-white/80 max-w-md">
                Descubrí miles de productos con envío gratis y pagos por QR, tarjeta o MercadoPago.
              </p>
              <div className="mt-6 flex gap-3 flex-wrap">
                <Link to="/productos">
                  <Button variant="secondary" size="lg">Explorar productos</Button>
                </Link>
                <Link to="/ofertas">
                  <Button variant="outline" size="lg" className="border-white/40 text-white hover:bg-white/10">
                    Ver ofertas
                  </Button>
                </Link>
              </div>
            </motion.div>
            {banners && banners[0] && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="hidden md:block">
                <img
                  src={getImageUrl(banners[0].image)}
                  alt={banners[0].title || 'Banner'}
                  className="rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
                />
              </motion.div>
            )}
          </div>
        </div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22><circle cx=%2250%22 cy=%2250%22 r=%221%22 fill=%22white%22 opacity=%220.3%22/></svg>')] opacity-30" />
      </section>

      <section className="container mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Truck, title: 'Envío gratis', desc: 'En compras +$50.000' },
          { icon: ShieldCheck, title: 'Pago seguro', desc: 'Stripe + MercadoPago' },
          { icon: CreditCard, title: 'Pago por QR', desc: 'Escaneá y listo' },
          { icon: RefreshCcw, title: 'Devoluciones', desc: '30 días de garantía' },
        ].map((f) => (
          <div key={f.title} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/40 text-primary-600">
              <f.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">{f.title}</p>
              <p className="text-xs text-slate-500">{f.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {categories && categories.length > 0 && (
        <section className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-bold">Categorías</h2>
            <Link to="/categorias" className="text-sm font-medium text-primary-600 hover:underline flex items-center gap-1">
              Ver todas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/productos?categorySlug=${cat.slug}`}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:shadow-lg hover:-translate-y-1 transition"
              >
                {cat.image ? (
                  <img src={getImageUrl(cat.image)} alt={cat.name} className="h-14 w-14 object-contain" />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-2xl">
                    {cat.icon || '📦'}
                  </div>
                )}
                <p className="text-xs font-medium text-center line-clamp-2">{cat.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-12">
        <div className="rounded-3xl bg-gradient-to-r from-orange-500 to-red-600 text-white p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Flame className="h-6 w-6" />
              <span className="uppercase font-bold text-sm tracking-wider">Oferta Flash</span>
            </div>
            <h3 className="text-3xl md:text-4xl font-black">Hasta 50% OFF</h3>
            <p className="mt-2 text-white/80">Solo por tiempo limitado. No te la pierdas.</p>
            <Link to="/ofertas" className="mt-4 inline-block">
              <Button variant="secondary" size="lg">Comprar ahora</Button>
            </Link>
          </div>
          <CountdownTimer targetDate={dealEnd} />
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold">Productos destacados</h2>
          <Link to="/productos?featured=true" className="text-sm font-medium text-primary-600 hover:underline flex items-center gap-1">
            Ver más <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={featured} loading={loadingFeatured} columns={4} />
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold">Más vendidos</h2>
          <Link to="/productos?sortBy=sold&sortOrder=desc" className="text-sm font-medium text-primary-600 hover:underline flex items-center gap-1">
            Ver más <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={bestSellers} loading={loadingBest} columns={4} />
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="rounded-3xl bg-slate-900 dark:bg-slate-800 text-white p-8 md:p-12 text-center">
          <h3 className="text-3xl font-bold">Suscribite y obtené 10% OFF</h3>
          <p className="mt-2 text-slate-300">Recibí ofertas exclusivas y novedades en tu email.</p>
          <form className="mt-6 flex max-w-md mx-auto gap-2">
            <input
              type="email"
              required
              placeholder="Tu email"
              className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <Button type="submit" variant="secondary">Suscribirme</Button>
          </form>
        </div>
      </section>
    </>
  );
}

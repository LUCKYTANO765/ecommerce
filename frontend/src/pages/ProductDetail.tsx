import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart, Minus, Plus, Share2, ShoppingCart, Truck, ShieldCheck, RefreshCcw } from 'lucide-react';
import { useProductBySlug, useRelatedProducts } from '@/hooks/useProducts';
import { useProductReviews, useCreateReview } from '@/hooks/useReviews';
import { useAddToCart } from '@/hooks/useCart';
import { useAddToWishlist, useRemoveFromWishlist, useWishlist } from '@/hooks/useWishlist';
import { useAuthStore } from '@/stores/auth.store';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ImageGallery } from '@/components/ui/ImageGallery';
import { PriceDisplay } from '@/components/ui/PriceDisplay';
import { StockBadge } from '@/components/ui/StockBadge';
import { StarRating } from '@/components/ui/StarRating';
import { VariantSelector } from '@/components/ui/VariantSelector';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProductGrid } from '@/components/ui/ProductGrid';
import { QRPayment } from '@/components/ui/QRPayment';
import { Textarea } from '@/components/ui/Textarea';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';
import type { ProductVariant } from '@/types';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const { data: product, isLoading } = useProductBySlug(slug);
  const { data: relatedData } = useRelatedProducts(product?.id || '');
  const { data: reviewsData } = useProductReviews(product?.id || '');
  const addToCart = useAddToCart();
  const createReview = useCreateReview(product?.id || '');
  const isAuth = useAuthStore((s) => s.isAuthenticated);
  const addWish = useAddToWishlist();
  const rmWish = useRemoveFromWishlist();
  const { data: wishlist } = useWishlist();

  const [variant, setVariant] = useState<ProductVariant | undefined>();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'desc' | 'reviews'>('desc');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (isLoading) return <FullPageSpinner />;
  if (!product) return <EmptyState title="Producto no encontrado" className="py-24" />;

  const inWishlist = wishlist?.some((w) => w.product.id === product.id);
  const activePrice = variant?.price ?? product.price;
  const maxStock = variant?.stock ?? product.stock;
  const outOfStock = maxStock <= 0;

  return (
    <>
      <Helmet>
        <title>{product.name} — Ecommerce</title>
        <meta name="description" content={product.description.slice(0, 160)} />
      </Helmet>

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb
          items={[
            { label: 'Productos', href: '/productos' },
            ...(product.category ? [{ label: product.category.name, href: `/productos?categorySlug=${product.category.slug}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <ImageGallery images={product.images} alt={product.name} />
          </div>

          <div className="space-y-5">
            <div>
              {product.brand && <p className="text-xs uppercase tracking-wider text-slate-500">{product.brand}</p>}
              <h1 className="text-3xl font-bold mt-1">{product.name}</h1>
              {(product.avgRating ?? 0) > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <StarRating rating={product.avgRating ?? 0} size={18} />
                  <span className="text-sm text-slate-500">
                    ({product.reviewCount ?? 0} {product.reviewCount === 1 ? 'reseña' : 'reseñas'})
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <PriceDisplay price={activePrice} comparePrice={product.comparePrice} size="xl" />
              <StockBadge stock={maxStock} />
              {product.featured && <Badge variant="info">Destacado</Badge>}
            </div>

            <p className="text-slate-600 dark:text-slate-300">{product.description}</p>

            {product.variants && product.variants.length > 0 && (
              <VariantSelector variants={product.variants} selected={variant} onSelect={setVariant} />
            )}

            <div className="flex items-center gap-3">
              <div className="flex items-center border-2 border-slate-300 dark:border-slate-700 rounded-xl">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                  disabled={qty >= maxStock}
                  className="p-3 disabled:opacity-30"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                size="lg"
                fullWidth
                disabled={outOfStock}
                loading={addToCart.isPending}
                onClick={() => addToCart.mutate({ product, quantity: qty, variant })}
              >
                <ShoppingCart className="h-5 w-5" />
                {outOfStock ? 'Sin stock' : 'Agregar al carrito'}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <QRPayment productId={product.id} amount={activePrice * qty} />
              <Button
                variant="outline"
                onClick={() => {
                  if (!isAuth) return;
                  if (inWishlist) rmWish.mutate(product.id);
                  else addWish.mutate(product.id);
                }}
                disabled={!isAuth}
              >
                <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
                {inWishlist ? 'En favoritos' : 'Favorito'}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              {[
                { icon: Truck, label: 'Envío gratis +$50K' },
                { icon: ShieldCheck, label: 'Compra protegida' },
                { icon: RefreshCcw, label: 'Devolución 30 días' },
              ].map((f) => (
                <div key={f.label} className="flex flex-col items-center text-center gap-1 py-2">
                  <f.icon className="h-5 w-5 text-primary-600" />
                  <span className="text-xs text-slate-600 dark:text-slate-400">{f.label}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                navigator.share?.({ title: product.name, url: window.location.href });
              }}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600"
            >
              <Share2 className="h-4 w-4" /> Compartir
            </button>
          </div>
        </div>

        <div className="mt-12 border-b border-slate-200 dark:border-slate-800 flex gap-6">
          <button
            onClick={() => setTab('desc')}
            className={`pb-3 text-sm font-semibold border-b-2 ${
              tab === 'desc' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500'
            }`}
          >
            Descripción
          </button>
          <button
            onClick={() => setTab('reviews')}
            className={`pb-3 text-sm font-semibold border-b-2 ${
              tab === 'reviews' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500'
            }`}
          >
            Reseñas ({reviewsData?.total ?? 0})
          </button>
        </div>

        <div className="mt-6">
          {tab === 'desc' && (
            <div className="prose dark:prose-invert max-w-none">
              <p>{product.description}</p>
              {product.tags.length > 0 && (
                <div className="flex gap-2 mt-4 flex-wrap">
                  {product.tags.map((t) => (
                    <Badge key={t} variant="outline">{t}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-6">
              {isAuth && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <h4 className="font-semibold mb-3">Escribí una reseña</h4>
                  <StarRating rating={rating} interactive onChange={setRating} size={24} />
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Contanos tu experiencia..."
                    className="mt-3"
                  />
                  <Button
                    className="mt-3"
                    loading={createReview.isPending}
                    onClick={() => {
                      createReview.mutate({ rating, comment });
                      setComment('');
                      setRating(5);
                    }}
                  >
                    Publicar
                  </Button>
                </div>
              )}

              {reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
                reviewsData.reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-9 w-9 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-bold">
                          {r.user?.name?.charAt(0) ?? 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{r.user?.name}</p>
                          <p className="text-xs text-slate-500">{formatDate(r.createdAt)}</p>
                        </div>
                      </div>
                      {r.verified && <Badge variant="success">Compra verificada</Badge>}
                    </div>
                    <StarRating rating={r.rating} className="mt-2" />
                    {r.comment && <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{r.comment}</p>}
                  </div>
                ))
              ) : (
                <EmptyState title="Aún no hay reseñas" description="Sé el primero en opinar." />
              )}
            </div>
          )}
        </div>

        {relatedData && relatedData.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Productos relacionados</h2>
            <ProductGrid products={relatedData} columns={4} />
          </section>
        )}
      </div>
    </>
  );
}

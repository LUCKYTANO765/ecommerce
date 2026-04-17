import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { getImageUrl } from '@/lib/utils';
import { PriceDisplay } from './PriceDisplay';
import { StarRating } from './StarRating';
import { Badge } from './Badge';
import { useAddToCart } from '@/hooks/useCart';
import { useAddToWishlist, useRemoveFromWishlist, useWishlist } from '@/hooks/useWishlist';
import { useAuthStore } from '@/stores/auth.store';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useAddToCart();
  const addWish = useAddToWishlist();
  const rmWish = useRemoveFromWishlist();
  const isAuth = useAuthStore((s) => s.isAuthenticated);
  const { data: wishlist } = useWishlist();
  const inWishlist = wishlist?.some((w) => w.product.id === product.id);
  const outOfStock = product.stock <= 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl transition-shadow"
    >
      <Link to={`/productos/${product.slug}`} className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={getImageUrl(product.images[0])}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {product.featured && (
          <Badge variant="info" className="absolute top-2 left-2">
            Destacado
          </Badge>
        )}
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Badge variant="danger">Sin stock</Badge>
          </div>
        )}
      </Link>

      {isAuth && (
        <button
          onClick={() => {
            if (inWishlist) rmWish.mutate(product.id);
            else addWish.mutate(product.id);
          }}
          className="absolute top-2 right-2 rounded-full bg-white/90 dark:bg-slate-900/90 p-2 shadow hover:scale-110 transition"
          aria-label="Favorito"
        >
          <Heart
            className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : 'text-slate-600 dark:text-slate-300'}`}
          />
        </button>
      )}

      <div className="flex flex-1 flex-col p-4">
        {product.brand && (
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{product.brand}</p>
        )}
        <Link to={`/productos/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 font-semibold text-slate-900 dark:text-slate-100 hover:text-primary-600 transition">
            {product.name}
          </h3>
        </Link>

        {(product.avgRating ?? 0) > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <StarRating rating={product.avgRating ?? 0} size={14} />
            <span className="text-xs text-slate-500">({product.reviewCount ?? 0})</span>
          </div>
        )}

        <div className="mt-auto pt-4">
          <PriceDisplay price={product.price} comparePrice={product.comparePrice} />
          <button
            onClick={() => addToCart.mutate({ product })}
            disabled={outOfStock || addToCart.isPending}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white py-2 text-sm font-medium transition disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock ? 'Sin stock' : 'Agregar'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

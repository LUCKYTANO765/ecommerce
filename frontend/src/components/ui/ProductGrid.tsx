import { ProductCard } from './ProductCard';
import { Skeleton } from './Skeleton';
import type { Product } from '@/types';

interface ProductGridProps {
  products?: Product[];
  loading?: boolean;
  columns?: 2 | 3 | 4 | 5;
}

const cols = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
};

export function ProductGrid({ products, loading, columns = 4 }: ProductGridProps) {
  if (loading) {
    return (
      <div className={`grid gap-4 ${cols[columns]}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square rounded-2xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) return null;

  return (
    <div className={`grid gap-4 ${cols[columns]}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

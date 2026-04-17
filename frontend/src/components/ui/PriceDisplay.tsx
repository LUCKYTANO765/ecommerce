import { formatPrice, getDiscountPercentage } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface PriceDisplayProps {
  price: number;
  comparePrice?: number | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizes = {
  sm: { price: 'text-sm', compare: 'text-xs' },
  md: { price: 'text-base', compare: 'text-sm' },
  lg: { price: 'text-xl', compare: 'text-base' },
  xl: { price: 'text-3xl', compare: 'text-lg' },
};

export function PriceDisplay({ price, comparePrice, size = 'md', className }: PriceDisplayProps) {
  const s = sizes[size];
  const discount = comparePrice ? getDiscountPercentage(price, comparePrice) : 0;

  return (
    <div className={cn('flex items-baseline gap-2 flex-wrap', className)}>
      <span className={cn('font-bold text-slate-900 dark:text-slate-100', s.price)}>
        {formatPrice(price)}
      </span>
      {comparePrice && comparePrice > price && (
        <>
          <span className={cn('text-slate-400 line-through', s.compare)}>
            {formatPrice(comparePrice)}
          </span>
          <span className="rounded-md bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-2 py-0.5 text-xs font-bold">
            -{discount}%
          </span>
        </>
      )}
    </div>
  );
}

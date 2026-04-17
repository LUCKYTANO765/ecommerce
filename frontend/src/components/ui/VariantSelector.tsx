import { cn } from '@/lib/utils';
import type { ProductVariant } from '@/types';

interface VariantSelectorProps {
  variants: ProductVariant[];
  selected?: ProductVariant;
  onSelect: (variant: ProductVariant) => void;
}

export function VariantSelector({ variants, selected, onSelect }: VariantSelectorProps) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Variantes</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => {
          const isSelected = selected?.id === v.id;
          const outOfStock = v.stock <= 0;
          return (
            <button
              key={v.id}
              disabled={outOfStock}
              onClick={() => onSelect(v)}
              className={cn(
                'px-4 py-2 rounded-xl border-2 text-sm font-medium transition',
                isSelected
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                  : 'border-slate-300 dark:border-slate-700 hover:border-primary-400',
                outOfStock && 'opacity-40 line-through cursor-not-allowed'
              )}
            >
              {v.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

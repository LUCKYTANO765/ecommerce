import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { ProductGrid } from '@/components/ui/ProductGrid';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Drawer } from '@/components/ui/Drawer';
import { SORT_OPTIONS, ITEMS_PER_PAGE } from '@/lib/constants';
import type { ProductFilters } from '@/types';

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);
  const [localMin, setLocalMin] = useState(sp.get('minPrice') || '');
  const [localMax, setLocalMax] = useState(sp.get('maxPrice') || '');

  const page = Number(sp.get('page') || '1');
  const sort = sp.get('sort') || 'createdAt-desc';
  const [sortBy, sortOrder] = sort.split('-') as [ProductFilters['sortBy'], ProductFilters['sortOrder']];

  const filters: ProductFilters = useMemo(
    () => ({
      search: sp.get('search') || undefined,
      categorySlug: sp.get('categorySlug') || undefined,
      categoryId: sp.get('categoryId') || undefined,
      minPrice: sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
      maxPrice: sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
      brand: sp.get('brand') || undefined,
      featured: sp.get('featured') === 'true' ? true : undefined,
      sortBy,
      sortOrder,
      page,
      limit: ITEMS_PER_PAGE,
    }),
    [sp, sortBy, sortOrder, page]
  );

  const { data, isLoading } = useProducts(filters);
  const { data: categories } = useCategories();

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(sp);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSp(next);
  };

  const clearFilters = () => setSp(new URLSearchParams());

  const applyPrice = () => {
    const next = new URLSearchParams(sp);
    if (localMin) next.set('minPrice', localMin);
    else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax);
    else next.delete('maxPrice');
    next.delete('page');
    setSp(next);
  };

  useEffect(() => {
    setLocalMin(sp.get('minPrice') || '');
    setLocalMax(sp.get('maxPrice') || '');
  }, [sp]);

  const activeFilterCount = ['search', 'categorySlug', 'minPrice', 'maxPrice', 'brand', 'featured'].filter((k) => sp.get(k)).length;

  const filterContent = (
    <div className="space-y-6 p-4">
      <div>
        <h4 className="font-semibold mb-2 text-sm">Categoría</h4>
        <div className="space-y-1">
          <button
            onClick={() => setParam('categorySlug', null)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
              !sp.get('categorySlug') ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-semibold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Todas
          </button>
          {categories?.map((c) => (
            <button
              key={c.id}
              onClick={() => setParam('categorySlug', c.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                sp.get('categorySlug') === c.slug ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-semibold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-2 text-sm">Rango de precio</h4>
        <div className="flex gap-2">
          <Input type="number" placeholder="Mín" value={localMin} onChange={(e) => setLocalMin(e.target.value)} />
          <Input type="number" placeholder="Máx" value={localMax} onChange={(e) => setLocalMax(e.target.value)} />
        </div>
        <Button fullWidth size="sm" className="mt-2" onClick={applyPrice}>Aplicar</Button>
      </div>

      {activeFilterCount > 0 && (
        <Button variant="outline" fullWidth onClick={clearFilters}>
          <X className="h-4 w-4" /> Limpiar filtros
        </Button>
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Productos — Ecommerce</title>
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Productos</h1>
            {data?.pagination && (
              <p className="text-sm text-slate-500 mt-1">
                {data.pagination.total} productos encontrados
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium relative"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <Select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              options={[...SORT_OPTIONS]}
              className="w-auto"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-[240px_1fr] gap-6">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {filterContent}
            </div>
          </aside>

          <div>
            {isLoading ? (
              <ProductGrid loading columns={4} />
            ) : data?.data && data.data.length > 0 ? (
              <>
                <ProductGrid products={data.data} columns={4} />
                <Pagination
                  page={page}
                  totalPages={data.pagination.totalPages}
                  onPageChange={(p) => setParam('page', String(p))}
                />
              </>
            ) : (
              <EmptyState
                title="Sin resultados"
                description="Probá cambiando los filtros o la búsqueda."
                action={<Button onClick={clearFilters}>Limpiar filtros</Button>}
              />
            )}
          </div>
        </div>
      </div>

      <Drawer open={filterOpen} onClose={() => setFilterOpen(false)} title="Filtros" side="left">
        {filterContent}
      </Drawer>
    </>
  );
}

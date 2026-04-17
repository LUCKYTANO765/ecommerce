import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useCategories } from '@/hooks/useCategories';
import { Skeleton } from '@/components/ui/Skeleton';
import { getImageUrl } from '@/lib/utils';

export default function Categories() {
  const { data: categories, isLoading } = useCategories();

  return (
    <>
      <Helmet>
        <title>Categorías — Ecommerce</title>
      </Helmet>
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8">Categorías</h1>
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories?.map((cat) => (
              <Link
                key={cat.id}
                to={`/productos?categorySlug=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 aspect-square hover:shadow-xl hover:-translate-y-1 transition"
              >
                {cat.image ? (
                  <img
                    src={getImageUrl(cat.image)}
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-6xl bg-primary-50 dark:bg-primary-900/30">
                    {cat.icon || '📦'}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <h3 className="text-white font-bold text-lg">{cat.name}</h3>
                  <p className="text-white/80 text-xs">
                    {cat._count?.products ?? 0} productos
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

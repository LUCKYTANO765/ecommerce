import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/hooks/useWishlist';
import { ProductGrid } from '@/components/ui/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export default function Wishlist() {
  const { data, isLoading } = useWishlist();

  return (
    <>
      <Helmet><title>Favoritos</title></Helmet>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Mis favoritos</h1>

        {isLoading ? (
          <ProductGrid loading columns={4} />
        ) : !data?.length ? (
          <EmptyState
            icon={<Heart className="h-12 w-12" />}
            title="Aún no tenés favoritos"
            description="Marcá los productos que te gusten con el corazón."
            action={<Link to="/productos"><Button>Explorar productos</Button></Link>}
          />
        ) : (
          <ProductGrid products={data.map((w) => w.product)} columns={4} />
        )}
      </div>
    </>
  );
}

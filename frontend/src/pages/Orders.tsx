import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Package } from 'lucide-react';
import { useOrders } from '@/hooks/useOrders';
import { EmptyState } from '@/components/ui/EmptyState';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { formatDate, formatPrice } from '@/lib/utils';
import { ORDER_STATUS_MAP, PAYMENT_STATUS_MAP } from '@/lib/constants';

export default function Orders() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useOrders(page);

  if (isLoading) return <FullPageSpinner />;

  return (
    <>
      <Helmet><title>Mis pedidos</title></Helmet>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Mis pedidos</h1>

        {!data?.data.length ? (
          <EmptyState
            icon={<Package className="h-12 w-12" />}
            title="Aún no tenés pedidos"
            description="Empezá a comprar y tus pedidos aparecerán aquí."
            action={<Link to="/productos"><Button>Ir a productos</Button></Link>}
          />
        ) : (
          <div className="space-y-4">
            {data.data.map((order) => {
              const status = ORDER_STATUS_MAP[order.status];
              const pay = PAYMENT_STATUS_MAP[order.paymentStatus];
              return (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start flex-wrap gap-3">
                    <div>
                      <p className="text-xs text-slate-500">Pedido</p>
                      <p className="font-semibold text-sm">#{order.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-slate-500 mt-1">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${status.color}`}>{status.label}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${pay.color}`}>{pay.label}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <p className="text-sm text-slate-500">{order.items.length} productos</p>
                    <p className="font-bold text-primary-600">{formatPrice(order.total)}</p>
                  </div>
                </Link>
              );
            })}
            <Pagination page={page} totalPages={data.pagination.totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </>
  );
}

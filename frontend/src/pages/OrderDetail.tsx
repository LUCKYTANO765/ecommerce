import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, MapPin, CreditCard, Package } from 'lucide-react';
import { useOrderById, useCancelOrder } from '@/hooks/useOrders';
import { usePaymentStatus } from '@/hooks/usePayment';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { QRPayment } from '@/components/ui/QRPayment';
import { formatDate, formatPrice, getImageUrl } from '@/lib/utils';
import { ORDER_STATUS_MAP, PAYMENT_STATUS_MAP, PAYMENT_METHOD_MAP } from '@/lib/constants';

export default function OrderDetail() {
  const { id = '' } = useParams();
  const { data: order, isLoading } = useOrderById(id);
  const cancel = useCancelOrder();
  usePaymentStatus(id, !!order && order.paymentStatus === 'PENDING');

  if (isLoading || !order) return <FullPageSpinner />;

  const status = ORDER_STATUS_MAP[order.status];
  const pay = PAYMENT_STATUS_MAP[order.paymentStatus];
  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

  return (
    <>
      <Helmet><title>Pedido #{order.id.slice(0, 8)}</title></Helmet>
      <div className="container mx-auto px-4 py-8">
        <Link to="/cuenta/pedidos" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-600 mb-4">
          <ArrowLeft className="h-4 w-4" /> Mis pedidos
        </Link>

        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Pedido #{order.id.slice(0, 8).toUpperCase()}</h1>
            <p className="text-sm text-slate-500 mt-1">{formatDate(order.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${status.color}`}>{status.label}</span>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${pay.color}`}>{pay.label}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-6">
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2"><Package className="h-4 w-4" /> Productos</h3>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img src={getImageUrl(item.product.images[0])} alt={item.product.name} className="h-16 w-16 rounded-lg object-cover" />
                    <div className="flex-1">
                      <Link to={`/productos/${item.product.slug}`} className="font-medium text-sm hover:text-primary-600">
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.quantity} x {formatPrice(item.price)}
                      </p>
                    </div>
                    <p className="font-semibold">{formatPrice(item.quantity * item.price)}</p>
                  </div>
                ))}
              </div>
            </section>

            {order.address && (
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <h3 className="font-bold mb-3 flex items-center gap-2"><MapPin className="h-4 w-4" /> Dirección de envío</h3>
                <p className="font-semibold text-sm">{order.address.name}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {order.address.street}, {order.address.city}, {order.address.state} ({order.address.zip})
                </p>
                {order.address.phone && <p className="text-xs text-slate-500 mt-1">{order.address.phone}</p>}
              </section>
            )}

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h3 className="font-bold mb-3 flex items-center gap-2"><CreditCard className="h-4 w-4" /> Pago</h3>
              <p className="text-sm">
                Método: <span className="font-semibold">{PAYMENT_METHOD_MAP[order.paymentMethod || ''] ?? order.paymentMethod}</span>
              </p>
              {order.trackingCode && (
                <p className="text-sm mt-1">Tracking: <span className="font-mono font-semibold">{order.trackingCode}</span></p>
              )}
            </section>
          </div>

          <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 h-fit sticky top-24">
            <h3 className="font-bold mb-4">Total</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Descuento</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Envío</span>
                <span>{order.shipping === 0 ? 'Gratis' : formatPrice(order.shipping)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(order.total)}</span>
              </div>
            </div>

            {order.paymentStatus === 'PENDING' && (
              <div className="mt-4">
                <QRPayment orderId={order.id} amount={order.total} label="Pagar ahora con QR" buttonVariant="primary" />
              </div>
            )}

            {canCancel && (
              <Button
                variant="danger"
                fullWidth
                className="mt-4"
                loading={cancel.isPending}
                onClick={() => {
                  if (confirm('¿Cancelar pedido?')) cancel.mutate(order.id);
                }}
              >
                Cancelar pedido
              </Button>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}

import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Eye } from 'lucide-react';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useAdmin';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { formatDate, formatPrice, getImageUrl } from '@/lib/utils';
import { ORDER_STATUS_MAP, PAYMENT_STATUS_MAP } from '@/lib/constants';
import type { Order, OrderStatus } from '@/types';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'CONFIRMED', label: 'Confirmado' },
  { value: 'PROCESSING', label: 'En preparación' },
  { value: 'SHIPPED', label: 'Enviado' },
  { value: 'DELIVERED', label: 'Entregado' },
  { value: 'CANCELLED', label: 'Cancelado' },
  { value: 'REFUNDED', label: 'Reembolsado' },
];

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [viewing, setViewing] = useState<Order | null>(null);

  const { data, isLoading } = useAdminOrders({ page, status: statusFilter || undefined });
  const updateStatus = useUpdateOrderStatus();

  return (
    <>
      <Helmet><title>Pedidos — Admin</title></Helmet>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <div className="w-56">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[{ value: '', label: 'Todos los estados' }, ...STATUS_OPTIONS]}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex justify-center"><Spinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Pago</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((o) => {
                  const pay = PAYMENT_STATUS_MAP[o.paymentStatus] || { label: o.paymentStatus, color: 'bg-slate-100 text-slate-800' };
                  return (
                    <tr key={o.id} className="border-t border-slate-200 dark:border-slate-800">
                      <td className="px-4 py-3 font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{o.user?.name || '—'}</p>
                        <p className="text-xs text-slate-500">{o.user?.email}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-3 font-semibold">{formatPrice(o.total)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${pay.color}`}>{pay.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-40">
                          <Select
                            value={o.status}
                            onChange={(e) =>
                              updateStatus.mutate({ orderId: o.id, status: e.target.value as OrderStatus })
                            }
                            options={STATUS_OPTIONS}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setViewing(o)}
                          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Ver detalle"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!data?.data.length && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">Sin pedidos.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="mt-6">
          <Pagination page={page} totalPages={data.pagination.totalPages} onPageChange={setPage} />
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? `Pedido #${viewing.id.slice(0, 8).toUpperCase()}` : ''} size="lg">
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-500">Cliente</p>
                <p className="font-semibold">{viewing.user?.name}</p>
                <p className="text-xs">{viewing.user?.email}</p>
              </div>
              <div>
                <p className="text-slate-500">Fecha</p>
                <p className="font-semibold">{formatDate(viewing.createdAt)}</p>
              </div>
              <div>
                <p className="text-slate-500">Estado</p>
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${ORDER_STATUS_MAP[viewing.status].color}`}>
                  {ORDER_STATUS_MAP[viewing.status].label}
                </span>
              </div>
              <div>
                <p className="text-slate-500">Pago</p>
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${PAYMENT_STATUS_MAP[viewing.paymentStatus].color}`}>
                  {PAYMENT_STATUS_MAP[viewing.paymentStatus].label}
                </span>
              </div>
            </div>

            {viewing.address && (
              <div className="text-sm">
                <p className="text-slate-500 mb-1">Dirección</p>
                <p>{viewing.address.name} — {viewing.address.street}, {viewing.address.city}, {viewing.address.state} ({viewing.address.zip})</p>
              </div>
            )}

            <div>
              <p className="text-slate-500 text-sm mb-2">Productos</p>
              <div className="space-y-2">
                {viewing.items.map((it) => (
                  <div key={it.id} className="flex gap-3 items-center">
                    <img src={getImageUrl(it.product.images[0])} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{it.product.name}</p>
                      <p className="text-xs text-slate-500">{it.quantity} x {formatPrice(it.price)}</p>
                    </div>
                    <p className="font-semibold text-sm">{formatPrice(it.quantity * it.price)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold">
              <span>Total</span>
              <span>{formatPrice(viewing.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

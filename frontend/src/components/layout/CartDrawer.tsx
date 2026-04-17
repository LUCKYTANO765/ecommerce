import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCartStore } from '@/stores/cart.store';
import { useRemoveFromCart, useUpdateCartQuantity } from '@/hooks/useCart';
import { formatPrice, getImageUrl } from '@/lib/utils';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const discount = useCartStore((s) => s.discount);
  const shipping = useCartStore((s) => s.shipping);
  const total = useCartStore((s) => s.total);
  const removeItem = useRemoveFromCart();
  const updateQty = useUpdateCartQuantity();

  return (
    <Drawer open={open} onClose={onClose} title={`Carrito (${items.length})`}>
      <div className="flex h-full flex-col">
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              icon={<ShoppingBag className="h-12 w-12" />}
              title="Tu carrito está vacío"
              description="Agregá productos para empezar"
              action={
                <Button onClick={onClose}>
                  <Link to="/productos">Explorar productos</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <img
                    src={getImageUrl(item.product.images[0])}
                    alt={item.product.name}
                    className="h-20 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/productos/${item.product.slug}`}
                      onClick={onClose}
                      className="text-sm font-medium line-clamp-2 hover:text-primary-600"
                    >
                      {item.product.name}
                    </Link>
                    {item.variant && (
                      <p className="text-xs text-slate-500 mt-0.5">{item.variant.name}</p>
                    )}
                    <p className="text-sm font-bold text-primary-600 mt-1">
                      {formatPrice(item.unitPrice)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg">
                        <button
                          onClick={() => updateQty.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-sm tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => updateQty.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem.mutate(item.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Descuento</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Envío</span>
                <span className="font-medium">{shipping === 0 ? 'Gratis' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-slate-200 dark:border-slate-800">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(total)}</span>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Link to="/carrito" onClick={onClose}>
                  <Button variant="outline" fullWidth>Ver carrito</Button>
                </Link>
                <Link to="/checkout" onClick={onClose}>
                  <Button fullWidth>Finalizar compra</Button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}

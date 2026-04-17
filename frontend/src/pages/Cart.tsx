import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Trash2, Minus, Plus, ShoppingBag, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCartStore } from '@/stores/cart.store';
import { useRemoveFromCart, useUpdateCartQuantity, useValidateCoupon } from '@/hooks/useCart';
import { formatPrice, getImageUrl } from '@/lib/utils';

export default function Cart() {
  const items = useCartStore((s) => s.items);
  const coupon = useCartStore((s) => s.coupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const subtotal = useCartStore((s) => s.subtotal);
  const discount = useCartStore((s) => s.discount);
  const shipping = useCartStore((s) => s.shipping);
  const total = useCartStore((s) => s.total);

  const remove = useRemoveFromCart();
  const update = useUpdateCartQuantity();
  const validateCoupon = useValidateCoupon();
  const [couponCode, setCouponCode] = useState('');

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="h-16 w-16" />}
          title="Tu carrito está vacío"
          description="Agregá productos para comenzar tu compra"
          action={
            <Link to="/productos">
              <Button>Explorar productos</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Carrito — Ecommerce</title>
      </Helmet>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Tu carrito</h1>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <Link to={`/productos/${item.product.slug}`} className="shrink-0">
                  <img
                    src={getImageUrl(item.product.images[0])}
                    alt={item.product.name}
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/productos/${item.product.slug}`} className="font-medium hover:text-primary-600 line-clamp-2">
                    {item.product.name}
                  </Link>
                  {item.variant && <p className="text-xs text-slate-500 mt-1">{item.variant.name}</p>}
                  <p className="text-lg font-bold text-primary-600 mt-1">{formatPrice(item.unitPrice)}</p>
                  <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg">
                      <button
                        onClick={() => update.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
                        className="p-2"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-10 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => update.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                        disabled={item.quantity >= item.maxStock}
                        className="p-2 disabled:opacity-30"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">{formatPrice(item.totalPrice)}</span>
                      <button
                        onClick={() => remove.mutate(item.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 h-fit sticky top-24">
            <h3 className="font-bold text-lg mb-4">Resumen</h3>

            <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              {!coupon ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (couponCode) validateCoupon.mutate(couponCode);
                  }}
                  className="flex gap-2"
                >
                  <Input
                    icon={<Tag className="h-4 w-4" />}
                    placeholder="Código"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  />
                  <Button type="submit" loading={validateCoupon.isPending}>Aplicar</Button>
                </form>
              ) : (
                <div className="flex items-center justify-between rounded-lg bg-green-50 dark:bg-green-900/30 px-3 py-2">
                  <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
                    <Tag className="h-4 w-4" />
                    <span className="font-semibold">{coupon.code}</span>
                  </div>
                  <button onClick={removeCoupon} className="text-red-500">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 py-4 border-b border-slate-200 dark:border-slate-800">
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
            </div>

            <div className="flex justify-between text-lg font-bold pt-4">
              <span>Total</span>
              <span className="text-primary-600">{formatPrice(total)}</span>
            </div>

            <Link to="/checkout" className="block mt-6">
              <Button fullWidth size="lg">Finalizar compra</Button>
            </Link>
            <Link to="/productos" className="block mt-2 text-center text-sm text-primary-600 hover:underline">
              Seguir comprando
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}

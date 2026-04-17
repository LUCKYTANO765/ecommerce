import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ChevronRight, CreditCard, MapPin, Package, QrCode, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useCartStore } from '@/stores/cart.store';
import { useAddresses, useCreateAddress } from '@/hooks/useAddresses';
import { useCreateOrder } from '@/hooks/useOrders';
import { formatPrice, getImageUrl, cn } from '@/lib/utils';
import { PROVINCES } from '@/lib/constants';
import type { PaymentMethod } from '@/types';

type Step = 1 | 2 | 3;

export default function Checkout() {
  const [step, setStep] = useState<Step>(1);
  const [addressId, setAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');
  const [notes, setNotes] = useState('');

  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const discount = useCartStore((s) => s.discount);
  const shipping = useCartStore((s) => s.shipping);
  const total = useCartStore((s) => s.total);
  const coupon = useCartStore((s) => s.coupon);

  const { data: addresses } = useAddresses();
  const createAddress = useCreateAddress();
  const createOrder = useCreateOrder();

  const [newAddr, setNewAddr] = useState({
    name: '',
    street: '',
    city: '',
    state: 'Buenos Aires',
    zip: '',
    country: 'Argentina',
    phone: '',
    isDefault: true,
  });

  if (items.length === 0) return <Navigate to="/carrito" replace />;

  const steps = [
    { n: 1, title: 'Dirección', icon: MapPin },
    { n: 2, title: 'Pago', icon: CreditCard },
    { n: 3, title: 'Confirmar', icon: Package },
  ];

  return (
    <>
      <Helmet>
        <title>Checkout — Ecommerce</title>
      </Helmet>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Finalizar compra</h1>

        <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
          {steps.map((s, i) => (
            <div key={s.n} className="flex items-center gap-2">
              <div
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium',
                  step === s.n
                    ? 'bg-primary-600 text-white'
                    : step > s.n
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                )}
              >
                <s.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{s.title}</span>
                <span className="sm:hidden">{s.n}</span>
              </div>
              {i < steps.length - 1 && <ChevronRight className="h-4 w-4 text-slate-400" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            {step === 1 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Dirección de envío</h3>
                {addresses && addresses.length > 0 && (
                  <div className="space-y-2 mb-6">
                    {addresses.map((a) => (
                      <label
                        key={a.id}
                        className={cn(
                          'flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition',
                          addressId === a.id
                            ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30'
                            : 'border-slate-200 dark:border-slate-800'
                        )}
                      >
                        <input
                          type="radio"
                          checked={addressId === a.id}
                          onChange={() => setAddressId(a.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{a.name}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {a.street}, {a.city}, {a.state} ({a.zip})
                          </p>
                          {a.phone && <p className="text-xs text-slate-500 mt-1">{a.phone}</p>}
                        </div>
                        {a.isDefault && (
                          <span className="text-xs rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 px-2 py-0.5">
                            Predeterminada
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                )}

                <details className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <summary className="cursor-pointer font-medium text-sm">
                    + Agregar nueva dirección
                  </summary>
                  <div className="mt-4 grid md:grid-cols-2 gap-3">
                    <Input label="Nombre" value={newAddr.name} onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })} />
                    <Input label="Teléfono" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                    <Input label="Calle y número" className="md:col-span-2" value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} />
                    <Input label="Ciudad" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                    <Select
                      label="Provincia"
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      options={PROVINCES.map((p) => ({ value: p, label: p }))}
                    />
                    <Input label="Código postal" value={newAddr.zip} onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })} />
                    <Input label="País" value={newAddr.country} onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })} />
                  </div>
                  <Button
                    className="mt-4"
                    loading={createAddress.isPending}
                    onClick={() => createAddress.mutate(newAddr, {
                      onSuccess: (a) => setAddressId(a.id),
                    })}
                  >
                    Guardar dirección
                  </Button>
                </details>

                <Button
                  fullWidth
                  className="mt-6"
                  disabled={!addressId}
                  onClick={() => setStep(2)}
                >
                  Continuar <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Método de pago</h3>
                <div className="space-y-2">
                  {[
                    { v: 'stripe' as const, label: 'Tarjeta (Stripe)', icon: CreditCard, desc: 'Visa, Mastercard, Amex' },
                    { v: 'mercadopago' as const, label: 'MercadoPago', icon: Wallet, desc: 'Tarjeta o dinero en cuenta' },
                    { v: 'qr' as const, label: 'Pago por QR', icon: QrCode, desc: 'Escaneá desde tu app bancaria' },
                    { v: 'transfer' as const, label: 'Transferencia', icon: Wallet, desc: 'CBU/CVU' },
                  ].map((m) => (
                    <label
                      key={m.v}
                      className={cn(
                        'flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer',
                        paymentMethod === m.v
                          ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30'
                          : 'border-slate-200 dark:border-slate-800'
                      )}
                    >
                      <input
                        type="radio"
                        checked={paymentMethod === m.v}
                        onChange={() => setPaymentMethod(m.v)}
                        className="mt-1"
                      />
                      <m.icon className="h-5 w-5 text-primary-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{m.label}</p>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2 mt-6">
                  <Button variant="outline" onClick={() => setStep(1)}>Atrás</Button>
                  <Button fullWidth onClick={() => setStep(3)}>Continuar</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Revisá tu pedido</h3>
                <div className="space-y-3 mb-4">
                  {items.map((it) => (
                    <div key={it.id} className="flex gap-3">
                      <img src={getImageUrl(it.product.images[0])} alt={it.product.name} className="h-16 w-16 rounded-lg object-cover" />
                      <div className="flex-1 text-sm">
                        <p className="font-medium line-clamp-1">{it.product.name}</p>
                        <p className="text-xs text-slate-500">Cantidad: {it.quantity}</p>
                      </div>
                      <span className="font-semibold text-sm">{formatPrice(it.totalPrice)}</span>
                    </div>
                  ))}
                </div>
                <textarea
                  placeholder="Notas adicionales (opcional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm min-h-[80px]"
                />
                <div className="flex gap-2 mt-6">
                  <Button variant="outline" onClick={() => setStep(2)}>Atrás</Button>
                  <Button
                    fullWidth
                    loading={createOrder.isPending}
                    onClick={() =>
                      createOrder.mutate({
                        addressId,
                        paymentMethod,
                        couponCode: coupon?.code,
                        notes: notes || undefined,
                      })
                    }
                  >
                    Confirmar pedido ({formatPrice(total)})
                  </Button>
                </div>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 h-fit sticky top-24">
            <h3 className="font-bold mb-4">Resumen</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{items.length} productos</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Descuento ({coupon?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Envío</span>
                <span>{shipping === 0 ? 'Gratis' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(total)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

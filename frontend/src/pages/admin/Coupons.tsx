import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Pencil, Trash2, Ticket } from 'lucide-react';
import {
  useAdminCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from '@/hooks/useAdmin';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { couponSchema, type CouponFormData } from '@/lib/validators';
import { formatPrice, formatDate } from '@/lib/utils';
import type { Coupon } from '@/types';

export default function AdminCoupons() {
  const { data, isLoading } = useAdminCoupons();
  const createMut = useCreateCoupon();
  const updateMut = useUpdateCoupon();
  const deleteMut = useDeleteCoupon();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);

  const form = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: { code: '', type: 'PERCENTAGE', value: 10, active: true },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ code: '', type: 'PERCENTAGE', value: 10, active: true });
    setOpen(true);
  }

  function openEdit(c: Coupon) {
    setEditing(c);
    form.reset({
      code: c.code,
      type: c.type,
      value: c.value,
      minOrder: c.minOrder ?? undefined,
      maxUses: c.maxUses ?? undefined,
      active: c.active,
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : undefined,
    });
    setOpen(true);
  }

  function onSubmit(values: CouponFormData) {
    if (editing) {
      updateMut.mutate({ id: editing.id, data: values }, { onSuccess: () => setOpen(false) });
    } else {
      createMut.mutate(values, { onSuccess: () => setOpen(false) });
    }
  }

  return (
    <>
      <Helmet><title>Cupones — Admin</title></Helmet>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <h1 className="text-2xl font-bold">Cupones</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nuevo cupón</Button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex justify-center"><Spinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Valor</th>
                  <th className="px-4 py-3">Mínimo</th>
                  <th className="px-4 py-3">Usos</th>
                  <th className="px-4 py-3">Vence</th>
                  <th className="px-4 py-3">Activo</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data?.map((c) => (
                  <tr key={c.id} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 font-mono font-semibold">
                        <Ticket className="h-4 w-4 text-primary-600" /> {c.code}
                      </span>
                    </td>
                    <td className="px-4 py-3">{c.type === 'PERCENTAGE' ? 'Porcentaje' : 'Fijo'}</td>
                    <td className="px-4 py-3 font-semibold">
                      {c.type === 'PERCENTAGE' ? `${c.value}%` : formatPrice(c.value)}
                    </td>
                    <td className="px-4 py-3">{c.minOrder ? formatPrice(c.minOrder) : '—'}</td>
                    <td className="px-4 py-3">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{c.expiresAt ? formatDate(c.expiresAt) : '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                        {c.active ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Eliminar cupón "${c.code}"?`)) deleteMut.mutate(c.id);
                          }}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data?.length && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">Sin cupones.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar cupón' : 'Nuevo cupón'}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <Input label="Código" {...form.register('code')} error={form.formState.errors.code?.message} placeholder="DESCUENTO20" />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Tipo"
              {...form.register('type')}
              options={[
                { value: 'PERCENTAGE', label: 'Porcentaje' },
                { value: 'FIXED', label: 'Monto fijo' },
              ]}
            />
            <Input label="Valor" type="number" step="0.01" {...form.register('value', { valueAsNumber: true })} error={form.formState.errors.value?.message} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Orden mínimo" type="number" step="0.01" {...form.register('minOrder', { valueAsNumber: true })} />
            <Input label="Usos máximos" type="number" {...form.register('maxUses', { valueAsNumber: true })} />
          </div>
          <Input label="Vencimiento" type="date" {...form.register('expiresAt')} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register('active')} />
            Activo
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={createMut.isPending || updateMut.isPending}>
              {editing ? 'Guardar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

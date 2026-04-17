import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '@/hooks/useAdmin';
import { useCategories } from '@/hooks/useCategories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { categorySchema, type CategoryFormData } from '@/lib/validators';
import { getImageUrl } from '@/lib/utils';
import type { Category } from '@/types';

export default function AdminCategories() {
  const { data, isLoading } = useCategories();
  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const deleteMut = useDeleteCategory();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '', order: 0, image: '', icon: '', parentId: '' },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: '', slug: '', order: 0, image: '', icon: '', parentId: '' });
    setOpen(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    form.reset({
      name: c.name,
      slug: c.slug,
      order: c.order,
      image: c.image ?? '',
      icon: c.icon ?? '',
      parentId: c.parentId ?? '',
    });
    setOpen(true);
  }

  function onSubmit(values: CategoryFormData) {
    const payload = { ...values, parentId: values.parentId || undefined };
    if (editing) {
      updateMut.mutate({ id: editing.id, data: payload }, { onSuccess: () => setOpen(false) });
    } else {
      createMut.mutate(payload, { onSuccess: () => setOpen(false) });
    }
  }

  return (
    <>
      <Helmet><title>Categorías — Admin</title></Helmet>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <h1 className="text-2xl font-bold">Categorías</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nueva categoría</Button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex justify-center"><Spinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left">
                <tr>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Padre</th>
                  <th className="px-4 py-3">Productos</th>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data?.map((c) => (
                  <tr key={c.id} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {c.image && (
                          <img src={getImageUrl(c.image)} alt="" className="h-8 w-8 rounded-lg object-cover" />
                        )}
                        <span className="font-medium">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{c.slug}</td>
                    <td className="px-4 py-3 text-slate-500">{c.parent?.name || '—'}</td>
                    <td className="px-4 py-3">{c._count?.products ?? 0}</td>
                    <td className="px-4 py-3">{c.order}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Eliminar "${c.name}"?`)) deleteMut.mutate(c.id);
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
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">Sin categorías.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar categoría' : 'Nueva categoría'}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <Input label="Nombre" {...form.register('name')} error={form.formState.errors.name?.message} />
          <Input label="Slug" {...form.register('slug')} error={form.formState.errors.slug?.message} />
          <Input label="Imagen (URL)" {...form.register('image')} />
          <Input label="Icono" {...form.register('icon')} />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Categoría padre"
              {...form.register('parentId')}
              options={[
                { value: '', label: 'Ninguna' },
                ...(data || [])
                  .filter((c) => !editing || c.id !== editing.id)
                  .map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <Input label="Orden" type="number" {...form.register('order', { valueAsNumber: true })} />
          </div>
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

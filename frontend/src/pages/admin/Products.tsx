import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import {
  useAdminProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from '@/hooks/useAdmin';
import { useCategories } from '@/hooks/useCategories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { productSchema, type ProductFormData } from '@/lib/validators';
import { formatPrice, getImageUrl } from '@/lib/utils';
import type { Product } from '@/types';

export default function AdminProducts() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const { data, isLoading } = useAdminProducts({ page, search });
  const { data: categories } = useCategories();
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();
  const deleteMut = useDeleteProduct();

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      status: 'ACTIVE',
      featured: false,
      stock: 0,
      price: 0,
      images: [],
      tags: [],
    },
  });

  function openCreate() {
    setEditing(null);
    form.reset({
      name: '',
      slug: '',
      description: '',
      price: 0,
      stock: 0,
      images: [],
      tags: [],
      status: 'ACTIVE',
      featured: false,
      categoryId: categories?.[0]?.id ?? '',
    });
    setOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    form.reset({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      comparePrice: p.comparePrice ?? undefined,
      stock: p.stock,
      sku: p.sku ?? '',
      brand: p.brand ?? '',
      categoryId: p.categoryId,
      images: p.images,
      tags: p.tags,
      status: p.status,
      featured: p.featured,
    });
    setOpen(true);
  }

  function onSubmit(values: ProductFormData) {
    const payload = {
      ...values,
      images: Array.isArray(values.images) ? values.images : [],
      tags: Array.isArray(values.tags) ? values.tags : [],
    };
    if (editing) {
      updateMut.mutate(
        { id: editing.id, data: payload },
        { onSuccess: () => setOpen(false) }
      );
    } else {
      createMut.mutate(payload, { onSuccess: () => setOpen(false) });
    }
  }

  return (
    <>
      <Helmet><title>Productos — Admin</title></Helmet>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <h1 className="text-2xl font-bold">Productos</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nuevo producto</Button>
      </div>

      <div className="mb-4 max-w-md">
        <Input
          icon={<Search className="h-4 w-4" />}
          placeholder="Buscar por nombre..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex justify-center"><Spinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((p) => (
                  <tr key={p.id} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={getImageUrl(p.images[0])} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.category?.name || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock === 0 ? 'text-red-500 font-semibold' : ''}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800">{p.status}</span>
                      {p.featured && <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700">Destacado</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(p)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" title="Editar">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Eliminar "${p.name}"?`)) deleteMut.mutate(p.id);
                          }}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data?.data.length && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500">Sin productos.</td>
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

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar producto' : 'Nuevo producto'} size="lg">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <Input label="Nombre" {...form.register('name')} error={form.formState.errors.name?.message} />
            <Input label="Slug" {...form.register('slug')} error={form.formState.errors.slug?.message} />
          </div>
          <Textarea label="Descripción" rows={4} {...form.register('description')} error={form.formState.errors.description?.message} />
          <div className="grid md:grid-cols-3 gap-3">
            <Input label="Precio" type="number" step="0.01" {...form.register('price', { valueAsNumber: true })} error={form.formState.errors.price?.message} />
            <Input label="Precio comparación" type="number" step="0.01" {...form.register('comparePrice', { valueAsNumber: true })} />
            <Input label="Stock" type="number" {...form.register('stock', { valueAsNumber: true })} error={form.formState.errors.stock?.message} />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <Input label="SKU" {...form.register('sku')} />
            <Input label="Marca" {...form.register('brand')} />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <Select
              label="Categoría"
              {...form.register('categoryId')}
              options={(categories || []).map((c) => ({ value: c.id, label: c.name }))}
              error={form.formState.errors.categoryId?.message}
            />
            <Select
              label="Estado"
              {...form.register('status')}
              options={[
                { value: 'ACTIVE', label: 'Activo' },
                { value: 'DRAFT', label: 'Borrador' },
                { value: 'ARCHIVED', label: 'Archivado' },
              ]}
            />
          </div>
          <Input
            label="Imágenes (URLs separadas por coma)"
            defaultValue={form.getValues('images')?.join(',') || ''}
            onChange={(e) => form.setValue('images', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
          />
          <Input
            label="Tags (separados por coma)"
            defaultValue={form.getValues('tags')?.join(',') || ''}
            onChange={(e) => form.setValue('tags', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register('featured')} />
            Destacado
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={createMut.isPending || updateMut.isPending}>
              {editing ? 'Guardar cambios' : 'Crear producto'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

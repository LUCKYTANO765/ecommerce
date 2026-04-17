import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  useAdminBanners,
  useCreateBanner,
  useUpdateBanner,
  useDeleteBanner,
} from '@/hooks/useAdmin';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { bannerSchema, type BannerFormData } from '@/lib/validators';
import { getImageUrl } from '@/lib/utils';
import type { Banner } from '@/types';

export default function AdminBanners() {
  const { data, isLoading } = useAdminBanners();
  const createMut = useCreateBanner();
  const updateMut = useUpdateBanner();
  const deleteMut = useDeleteBanner();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);

  const form = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema),
    defaultValues: { image: '', position: 0, active: true },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ image: '', link: '', title: '', subtitle: '', position: 0, active: true });
    setOpen(true);
  }

  function openEdit(b: Banner) {
    setEditing(b);
    form.reset({
      image: b.image,
      link: b.link ?? '',
      title: b.title ?? '',
      subtitle: b.subtitle ?? '',
      position: b.position,
      active: b.active,
    });
    setOpen(true);
  }

  function onSubmit(values: BannerFormData) {
    if (editing) {
      updateMut.mutate({ id: editing.id, data: values }, { onSuccess: () => setOpen(false) });
    } else {
      createMut.mutate(values, { onSuccess: () => setOpen(false) });
    }
  }

  return (
    <>
      <Helmet><title>Banners — Admin</title></Helmet>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <h1 className="text-2xl font-bold">Banners</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nuevo banner</Button>
      </div>

      {isLoading ? (
        <div className="p-10 flex justify-center"><Spinner /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {data?.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="relative aspect-[16/7] bg-slate-100 dark:bg-slate-800">
                <img src={getImageUrl(b.image)} alt={b.title || ''} className="w-full h-full object-cover" />
                {!b.active && (
                  <span className="absolute top-2 left-2 bg-slate-900/80 text-white text-xs px-2 py-0.5 rounded-full">
                    Inactivo
                  </span>
                )}
              </div>
              <div className="p-4">
                {b.title && <p className="font-semibold">{b.title}</p>}
                {b.subtitle && <p className="text-sm text-slate-500">{b.subtitle}</p>}
                {b.link && <p className="text-xs text-slate-400 mt-1 truncate">→ {b.link}</p>}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Posición {b.position}</span>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(b)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Eliminar banner?')) deleteMut.mutate(b.id);
                      }}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {!data?.length && (
            <div className="md:col-span-2 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
              Sin banners.
            </div>
          )}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar banner' : 'Nuevo banner'}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <Input label="Imagen (URL)" {...form.register('image')} error={form.formState.errors.image?.message} />
          <Input label="Link" {...form.register('link')} placeholder="/productos" />
          <Input label="Título" {...form.register('title')} />
          <Input label="Subtítulo" {...form.register('subtitle')} />
          <Input label="Posición" type="number" {...form.register('position', { valueAsNumber: true })} />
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

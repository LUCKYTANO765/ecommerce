import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Package, Heart, MapPin, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/stores/auth.store';
import { useUpdateProfile } from '@/hooks/useAuth';
import { useAddresses, useCreateAddress, useDeleteAddress } from '@/hooks/useAddresses';
import { profileSchema, addressSchema, type ProfileFormData, type AddressFormData } from '@/lib/validators';
import { PROVINCES } from '@/lib/constants';

export default function Account() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useUpdateProfile();
  const { data: addresses } = useAddresses();
  const createAddress = useCreateAddress();
  const deleteAddress = useDeleteAddress();
  const [addrOpen, setAddrOpen] = useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', phone: user?.phone || '', avatar: user?.avatar || '' },
  });

  const addrForm = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'Argentina', state: 'Buenos Aires', isDefault: false },
  });

  return (
    <>
      <Helmet><title>Mi cuenta — Ecommerce</title></Helmet>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Mi cuenta</h1>

        <div className="grid md:grid-cols-[240px_1fr] gap-6">
          <aside className="space-y-1">
            {[
              { to: '/cuenta', label: 'Perfil', icon: User },
              { to: '/cuenta/pedidos', label: 'Pedidos', icon: Package },
              { to: '/cuenta/favoritos', label: 'Favoritos', icon: Heart },
            ].map((i) => (
              <Link
                key={i.to}
                to={i.to}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <i.icon className="h-4 w-4" /> {i.label}
              </Link>
            ))}
          </aside>

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h2 className="text-lg font-bold mb-4">Datos personales</h2>
              <form onSubmit={profileForm.handleSubmit((d) => updateProfile.mutate(d))} className="grid md:grid-cols-2 gap-4">
                <Input label="Nombre" {...profileForm.register('name')} error={profileForm.formState.errors.name?.message} />
                <Input label="Email" value={user?.email} disabled />
                <Input label="Teléfono" {...profileForm.register('phone')} />
                <Input label="Avatar URL" {...profileForm.register('avatar')} />
                <div className="md:col-span-2">
                  <Button loading={updateProfile.isPending}>Guardar cambios</Button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2"><MapPin className="h-5 w-5" /> Mis direcciones</h2>
                <Button size="sm" onClick={() => setAddrOpen(true)}>
                  <Plus className="h-4 w-4" /> Agregar
                </Button>
              </div>
              <div className="space-y-2">
                {addresses?.length === 0 && (
                  <p className="text-sm text-slate-500">No tenés direcciones guardadas.</p>
                )}
                {addresses?.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                    <MapPin className="h-4 w-4 text-primary-600 mt-1 shrink-0" />
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{a.name}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {a.street}, {a.city}, {a.state} ({a.zip})
                      </p>
                      {a.phone && <p className="text-xs text-slate-500">{a.phone}</p>}
                    </div>
                    {a.isDefault && <span className="text-xs rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 px-2 py-0.5">Predeterminada</span>}
                    <button onClick={() => deleteAddress.mutate(a.id)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      <Modal open={addrOpen} onClose={() => setAddrOpen(false)} title="Nueva dirección">
        <form
          onSubmit={addrForm.handleSubmit((d) =>
            createAddress.mutate(d, {
              onSuccess: () => {
                setAddrOpen(false);
                addrForm.reset();
              },
            })
          )}
          className="space-y-3"
        >
          <Input label="Nombre" {...addrForm.register('name')} error={addrForm.formState.errors.name?.message} />
          <Input label="Calle y número" {...addrForm.register('street')} error={addrForm.formState.errors.street?.message} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Ciudad" {...addrForm.register('city')} error={addrForm.formState.errors.city?.message} />
            <Select
              label="Provincia"
              {...addrForm.register('state')}
              options={PROVINCES.map((p) => ({ value: p, label: p }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Código postal" {...addrForm.register('zip')} />
            <Input label="Teléfono" {...addrForm.register('phone')} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...addrForm.register('isDefault')} />
            Establecer como predeterminada
          </label>
          <Button fullWidth type="submit" loading={createAddress.isPending}>
            Guardar dirección
          </Button>
        </form>
      </Modal>
    </>
  );
}

import { Helmet } from 'react-helmet-async';
import { DollarSign, ShoppingBag, Package, Users, TrendingUp } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useDashboardKPIs } from '@/hooks/useAdmin';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { formatPrice, formatDate } from '@/lib/utils';
import { ORDER_STATUS_MAP } from '@/lib/constants';

interface KpiCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  sub?: string;
}

function KpiCard({ label, value, icon: Icon, accent, sub }: KpiCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${accent}`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const { data, isLoading } = useDashboardKPIs();

  if (isLoading || !data) return <FullPageSpinner />;

  const statusData = Object.entries(data.ordersByStatus || {}).map(([k, v]) => ({
    name: ORDER_STATUS_MAP[k]?.label || k,
    value: v,
  }));

  return (
    <>
      <Helmet><title>Dashboard — Admin</title></Helmet>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Ingresos totales"
          value={formatPrice(data.totalRevenue)}
          icon={DollarSign}
          accent="bg-green-500"
          sub={`Hoy: ${formatPrice(data.revenueToday)}`}
        />
        <KpiCard
          label="Pedidos"
          value={String(data.totalOrders)}
          icon={ShoppingBag}
          accent="bg-blue-500"
          sub={`Hoy: ${data.ordersToday}`}
        />
        <KpiCard
          label="Productos"
          value={String(data.totalProducts)}
          icon={Package}
          accent="bg-purple-500"
        />
        <KpiCard
          label="Usuarios"
          value={String(data.totalUsers)}
          icon={Users}
          accent="bg-pink-500"
          sub={`Ticket prom: ${formatPrice(data.averageOrderValue)}`}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Ventas por mes
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.salesByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(v: number) => formatPrice(v)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Ingresos" stroke="#6366f1" strokeWidth={2} />
                <Line type="monotone" dataKey="orders" name="Pedidos" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-bold mb-4">Pedidos por estado</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-bold mb-4">Top productos</h3>
          <div className="space-y-2">
            {data.topProducts?.length ? (
              data.topProducts.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <span className="h-7 w-7 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.sold} vendidos</p>
                  </div>
                  <p className="font-semibold text-sm">{formatPrice(p.revenue)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">Sin datos aún.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-bold mb-4">Últimos pedidos</h3>
          <div className="space-y-2">
            {data.recentOrders?.length ? (
              data.recentOrders.map((o) => {
                const st = ORDER_STATUS_MAP[o.status] || { label: o.status, color: 'bg-slate-100 text-slate-800' };
                return (
                  <div key={o.id} className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{o.userName}</p>
                      <p className="text-xs text-slate-500">{formatDate(o.createdAt)}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${st.color}`}>
                      {st.label}
                    </span>
                    <p className="font-semibold text-sm">{formatPrice(o.total)}</p>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-500">Sin pedidos aún.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

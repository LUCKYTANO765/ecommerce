import { prisma } from "../config/prisma";
import { DashboardKPIs } from "../types";

/**
 * Calcula los KPIs del dashboard admin
 */
export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalRevenueData,
    totalOrders,
    totalProducts,
    totalUsers,
    ordersToday,
    revenueTodayData,
    topProductsData,
    recentOrdersData,
    ordersByStatusRaw,
    salesByMonthRaw,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { paymentStatus: "PAID" },
      _sum: { total: true },
    }),
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfToday }, paymentStatus: "PAID" },
      _sum: { total: true },
    }),
    prisma.product.findMany({
      orderBy: { sold: "desc" },
      take: 5,
      select: { id: true, name: true, sold: true, price: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        total: true,
        status: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: sixMonthsAgo }, paymentStatus: "PAID" },
      select: { total: true, createdAt: true },
    }),
  ]);

  const totalRevenue = totalRevenueData._sum.total || 0;
  const revenueToday = revenueTodayData._sum.total || 0;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const ordersByStatus: Record<string, number> = {};
  ordersByStatusRaw.forEach((g) => {
    ordersByStatus[g.status] = g._count.status;
  });

  // Agrupar ventas por mes
  const salesByMonth: Record<string, { month: string; revenue: number; orders: number }> = {};
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    salesByMonth[key] = { month: key, revenue: 0, orders: 0 };
  }
  salesByMonthRaw.forEach((o) => {
    const key = `${o.createdAt.getFullYear()}-${String(o.createdAt.getMonth() + 1).padStart(2, "0")}`;
    if (salesByMonth[key]) {
      salesByMonth[key].revenue += o.total;
      salesByMonth[key].orders += 1;
    }
  });
  const salesByMonthArray = Object.values(salesByMonth).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  const topProducts = topProductsData.map((p) => ({
    id: p.id,
    name: p.name,
    sold: p.sold,
    revenue: p.sold * p.price,
  }));

  const recentOrders = recentOrdersData.map((o) => ({
    id: o.id,
    total: o.total,
    status: o.status,
    createdAt: o.createdAt,
    userName: o.user.name,
  }));

  return {
    totalRevenue,
    totalOrders,
    totalProducts,
    totalUsers,
    ordersToday,
    revenueToday,
    averageOrderValue: Math.round(averageOrderValue * 100) / 100,
    topProducts,
    recentOrders,
    ordersByStatus,
    salesByMonth: salesByMonthArray,
  };
}

/**
 * Lista usuarios (admin)
 */
export async function listUsers(search?: string) {
  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  return prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatar: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Reporte de ventas en rango de fechas
 */
export async function getSalesReport(startDate?: string, endDate?: string) {
  const where: Record<string, unknown> = { paymentStatus: "PAID" };
  if (startDate || endDate) {
    const created: Record<string, Date> = {};
    if (startDate) created.gte = new Date(startDate);
    if (endDate) created.lte = new Date(endDate);
    where.createdAt = created;
  }

  const [orders, totals] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.aggregate({
      where,
      _sum: { total: true, subtotal: true, discount: true, shipping: true },
      _count: true,
    }),
  ]);

  return {
    orders,
    summary: {
      count: totals._count,
      total: totals._sum.total || 0,
      subtotal: totals._sum.subtotal || 0,
      discount: totals._sum.discount || 0,
      shipping: totals._sum.shipping || 0,
    },
  };
}

/**
 * Actualizar usuario (admin) - role, etc.
 */
export async function adminUpdateUser(
  userId: string,
  input: { name?: string; role?: "USER" | "ADMIN"; phone?: string }
) {
  return prisma.user.update({
    where: { id: userId },
    data: input,
    select: { id: true, name: true, email: true, role: true, phone: true, avatar: true },
  });
}

import { prisma } from "@/lib/db";
import { jalaliMonthName, jalaliMonthStart, toJalali } from "@/lib/jalali";
import { listProducts } from "@/lib/products";

const DAY = 24 * 60 * 60 * 1000;
const ACTIVE_STATUSES = ["PENDING", "PAID", "PACKING", "SHIPPED"];

function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export type StatsCalendar = "gregory" | "jalali";

interface MonthBucket {
  key: string;
  label: string;
  revenue: number;
  orders: number;
  subtotal: number;
  discount: number;
  shipping: number;
  start: number;
  end: number;
}

const gregorianLabel = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
  calendar: "gregory",
});

/**
 * The last twelve months, bucketed either in the Gregorian calendar or in the
 * Hijri Shamsi one. Jalali months start at 00:00 UTC on their first day, so a
 * "دی" bar holds exactly the orders placed between 1 دی and 30 دی.
 */
function buildMonths(calendar: StatsCalendar, now: Date): MonthBucket[] {
  const months: MonthBucket[] = [];

  if (calendar === "jalali") {
    const current = toJalali(now);
    for (let index = 11; index >= 0; index -= 1) {
      const offset = current.jm - 1 - index;
      const jy = current.jy + Math.floor(offset / 12);
      const jm = (((offset % 12) + 12) % 12) + 1;
      const start = jalaliMonthStart(jy, jm);
      const end = jm === 12 ? jalaliMonthStart(jy + 1, 1) : jalaliMonthStart(jy, jm + 1);
      months.push({
        key: `${jy}-${String(jm).padStart(2, "0")}`,
        label: jalaliMonthName(jm),
        revenue: 0,
        orders: 0,
        subtotal: 0,
        discount: 0,
        shipping: 0,
        start: start.getTime(),
        end: end.getTime(),
      });
    }
    return months;
  }

  for (let index = 11; index >= 0; index -= 1) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1));
    const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
    months.push({
      key: monthKey(start),
      label: gregorianLabel.format(start),
      revenue: 0,
      orders: 0,
      subtotal: 0,
      discount: 0,
      shipping: 0,
      start: start.getTime(),
      end: end.getTime(),
    });
  }
  return months;
}

function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function share(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

export interface FinanceMethod {
  method: string;
  orders: number;
  revenue: number;
  share: number;
}

export interface FinanceShippingMethod {
  method: string;
  orders: number;
  shipping: number;
  revenue: number;
  share: number;
}

export interface FinanceCoupon {
  code: string;
  orders: number;
  discount: number;
  revenue: number;
}

export interface AdminFinance {
  windowDays: number;
  grossSales: number;
  discountTotal: number;
  shippingTotal: number;
  netRevenue: number;
  discountRate: number;
  discountedOrders: number;
  avgDiscount: number;
  avgUnitsPerOrder: number;
  avgItemPrice: number;
  cancelled: { count: number; total: number };
  pendingWindow: { count: number; total: number };
  collectedWindow: { count: number; total: number };
  largestOrder: { number: string; customerName: string; total: number } | null;
  methods: FinanceMethod[];
  shippingMethods: FinanceShippingMethod[];
  coupons: FinanceCoupon[];
  lifetime: {
    collected: number;
    collectedOrders: number;
    awaiting: number;
    awaitingOrders: number;
    cancelledValue: number;
    cancelledOrders: number;
    totalSubtotal: number;
    totalDiscount: number;
    totalShipping: number;
    codReceivable: number;
    codReceivableOrders: number;
  };
}

export interface AdminStats {
  generatedAt: string;
  windowDays: number;
  revenue: number;
  orders: number;
  averageOrder: number;
  units: number;
  deltas: { revenue: number | null; orders: number | null; averageOrder: number | null };
  statusCounts: Record<string, number>;
  activeOrders: number;
  calendar: StatsCalendar;
  months: {
    key: string;
    label: string;
    revenue: number;
    orders: number;
    subtotal: number;
    discount: number;
    shipping: number;
  }[];
  finance: AdminFinance;
  top: { slug: string; name: string; units: number; revenue: number }[];
  recent: {
    id: string;
    number: string;
    customerName: string;
    total: number;
    status: string;
    createdAt: string;
    units: number;
  }[];
  customers: number;
  reviews: { total: number; approved: number; pending: number; average: number };
  feedbackNew: number;
  lowStock: { slug: string; name: string; stock: number }[];
  topCustomers: { name: string; email: string; orders: number; total: number }[];
}

/** Everything the operations dashboard shows, computed from real orders. */
export async function getAdminStats(calendar: StatsCalendar = "gregory"): Promise<AdminStats> {
  const now = new Date();
  const start30 = new Date(now.getTime() - 30 * DAY);
  const start60 = new Date(now.getTime() - 60 * DAY);
  const months = buildMonths(calendar, now);
  const rangeStart = new Date(Math.min(...months.map((month) => month.start)));

  const [orders, statusGroups, customers, reviewGroups, approvedRating, feedbackNew, topCustomers] =
    await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: rangeStart } },
        orderBy: { createdAt: "desc" },
        take: 5000,
        select: {
          id: true,
          number: true,
          customerName: true,
          total: true,
          subtotal: true,
          discount: true,
          shipping: true,
          couponCode: true,
          paymentMethod: true,
          shippingMethod: true,
          status: true,
          createdAt: true,
          items: { select: { slug: true, name: true, qty: true, unitPrice: true } },
        },
      }),
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
        _sum: { total: true, subtotal: true, discount: true, shipping: true },
      }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.review.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.review.aggregate({ where: { status: "APPROVED" }, _avg: { rating: true } }),
      prisma.feedback.count({ where: { status: "NEW" } }),
      prisma.order.groupBy({
        by: ["userId"],
        where: { userId: { not: null }, status: { not: "CANCELLED" } },
        _sum: { total: true },
        _count: { _all: true },
        orderBy: { _sum: { total: "desc" } },
        take: 5,
      }),
    ]);

  const paid = orders.filter((order) => order.status !== "CANCELLED");
  const current = paid.filter((order) => order.createdAt >= start30);
  const previous = paid.filter((order) => order.createdAt >= start60 && order.createdAt < start30);

  const revenueOf = (list: typeof paid) => list.reduce((sum, order) => sum + order.total, 0);
  const unitsOf = (list: typeof paid) =>
    list.reduce((sum, order) => sum + order.items.reduce((count, item) => count + item.qty, 0), 0);

  const revenue = revenueOf(current);
  const previousRevenue = revenueOf(previous);
  const averageOrder = current.length ? Math.round(revenue / current.length) : 0;
  const previousAverage = previous.length ? Math.round(previousRevenue / previous.length) : 0;

  const statusCounts: Record<string, number> = {};
  for (const group of statusGroups) statusCounts[group.status] = group._count._all;

  for (const order of paid) {
    const time = order.createdAt.getTime();
    const bucket = months.find((month) => time >= month.start && time < month.end);
    if (!bucket) continue;
    bucket.revenue += order.total;
    bucket.orders += 1;
    bucket.subtotal += order.subtotal;
    bucket.discount += order.discount;
    bucket.shipping += order.shipping;
  }

  // ---- Finance: 30-day breakdown plus lifetime settlement figures ----
  const sumOf = (list: typeof paid, pick: (order: (typeof paid)[number]) => number) =>
    list.reduce((sum, order) => sum + pick(order), 0);
  const grossSales = sumOf(current, (order) => order.subtotal);
  const discountTotal = sumOf(current, (order) => order.discount);
  const shippingTotal = sumOf(current, (order) => order.shipping);
  const netRevenue = sumOf(current, (order) => order.total);
  const discountedOrders = current.filter((order) => order.discount > 0).length;
  const windowUnits = unitsOf(current);
  const cancelledInWindow = orders.filter(
    (order) => order.status === "CANCELLED" && order.createdAt >= start30,
  );
  const pendingWindow = current.filter((order) => order.status === "PENDING");
  const collectedWindow = current.filter((order) => order.status !== "PENDING");

  const methodTotals = new Map<string, { orders: number; revenue: number }>();
  const shippingTotals = new Map<string, { orders: number; shipping: number; revenue: number }>();
  const couponTotals = new Map<string, { orders: number; discount: number; revenue: number }>();
  for (const order of current) {
    const method = methodTotals.get(order.paymentMethod) ?? { orders: 0, revenue: 0 };
    method.orders += 1;
    method.revenue += order.total;
    methodTotals.set(order.paymentMethod, method);

    const carrier = shippingTotals.get(order.shippingMethod) ?? { orders: 0, shipping: 0, revenue: 0 };
    carrier.orders += 1;
    carrier.shipping += order.shipping;
    carrier.revenue += order.total;
    shippingTotals.set(order.shippingMethod, carrier);

    if (order.couponCode) {
      const coupon = couponTotals.get(order.couponCode) ?? { orders: 0, discount: 0, revenue: 0 };
      coupon.orders += 1;
      coupon.discount += order.discount;
      coupon.revenue += order.total;
      couponTotals.set(order.couponCode, coupon);
    }
  }
  const largest = current.reduce<(typeof current)[number] | null>(
    (best, order) => (best === null || order.total > best.total ? order : best),
    null,
  );

  // Lifetime sums per status come from the grouped query so the numbers stay
  // accurate even when the twelve-month list is capped.
  const lifetimeCollectedStatuses = ["PAID", "PACKING", "SHIPPED", "DELIVERED"];
  const sumStatus = (
    statuses: string[],
    pick: (group: (typeof statusGroups)[number]) => number,
  ) =>
    statusGroups
      .filter((group) => statuses.includes(group.status))
      .reduce((sum, group) => sum + pick(group), 0);
  const countStatus = (statuses: string[]) =>
    statusGroups
      .filter((group) => statuses.includes(group.status))
      .reduce((sum, group) => sum + group._count._all, 0);

  const collectedOrders = countStatus(lifetimeCollectedStatuses);
  const awaitingOrders = countStatus(["PENDING"]);
  const cancelledOrders = countStatus(["CANCELLED"]);
  const codGroups = await prisma.order.groupBy({
    by: ["paymentMethod"],
    where: { paymentMethod: "cod", status: { in: ["PENDING", "PAID", "PACKING", "SHIPPED"] } },
    _count: { _all: true },
    _sum: { total: true },
  });
  const codReceivable = codGroups.reduce((sum, group) => sum + (group._sum.total ?? 0), 0);
  const codReceivableOrders = codGroups.reduce((sum, group) => sum + group._count._all, 0);

  const productTotals = new Map<string, { slug: string; name: string; units: number; revenue: number }>();
  for (const order of current) {
    for (const item of order.items) {
      const entry =
        productTotals.get(item.slug) ??
        { slug: item.slug, name: item.name, units: 0, revenue: 0 };
      entry.units += item.qty;
      entry.revenue += item.unitPrice * item.qty;
      productTotals.set(item.slug, entry);
    }
  }

  const reviewCounts = Object.fromEntries(
    reviewGroups.map((group) => [group.status, group._count._all]),
  ) as Record<string, number>;
  const approved = reviewCounts.APPROVED ?? 0;

  const userIds = topCustomers.map((entry) => entry.userId).filter((id): id is string => Boolean(id));
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true, email: true },
      })
    : [];

  return {
    generatedAt: now.toISOString(),
    windowDays: 30,
    revenue,
    orders: current.length,
    averageOrder,
    units: unitsOf(current),
    deltas: {
      revenue: percentChange(revenue, previousRevenue),
      orders: percentChange(current.length, previous.length),
      averageOrder: percentChange(averageOrder, previousAverage),
    },
    statusCounts,
    activeOrders: ACTIVE_STATUSES.reduce((sum, status) => sum + (statusCounts[status] ?? 0), 0),
    calendar,
    months: months.map(
      ({
        key,
        label,
        revenue: monthRevenue,
        orders: monthOrders,
        subtotal: monthSubtotal,
        discount: monthDiscount,
        shipping: monthShipping,
      }) => ({
        key,
        label,
        revenue: monthRevenue,
        orders: monthOrders,
        subtotal: monthSubtotal,
        discount: monthDiscount,
        shipping: monthShipping,
      }),
    ),
    finance: {
      windowDays: 30,
      grossSales,
      discountTotal,
      shippingTotal,
      netRevenue,
      discountRate: share(discountTotal, grossSales),
      discountedOrders,
      avgDiscount: discountedOrders ? Math.round(discountTotal / discountedOrders) : 0,
      avgUnitsPerOrder: current.length ? Math.round((windowUnits / current.length) * 10) / 10 : 0,
      avgItemPrice: windowUnits ? Math.round(grossSales / windowUnits) : 0,
      cancelled: {
        count: cancelledInWindow.length,
        total: cancelledInWindow.reduce((sum, order) => sum + order.total, 0),
      },
      pendingWindow: {
        count: pendingWindow.length,
        total: pendingWindow.reduce((sum, order) => sum + order.total, 0),
      },
      collectedWindow: {
        count: collectedWindow.length,
        total: collectedWindow.reduce((sum, order) => sum + order.total, 0),
      },
      largestOrder: largest
        ? { number: largest.number, customerName: largest.customerName, total: largest.total }
        : null,
      methods: [...methodTotals.entries()]
        .map(([method, entry]) => ({
          method,
          orders: entry.orders,
          revenue: entry.revenue,
          share: share(entry.revenue, netRevenue),
        }))
        .sort((a, b) => b.revenue - a.revenue),
      shippingMethods: [...shippingTotals.entries()]
        .map(([method, entry]) => ({
          method,
          orders: entry.orders,
          shipping: entry.shipping,
          revenue: entry.revenue,
          share: share(entry.revenue, netRevenue),
        }))
        .sort((a, b) => b.revenue - a.revenue),
      coupons: [...couponTotals.entries()]
        .map(([code, entry]) => ({
          code,
          orders: entry.orders,
          discount: entry.discount,
          revenue: entry.revenue,
        }))
        .sort((a, b) => b.discount - a.discount),
      lifetime: {
        collected: sumStatus(lifetimeCollectedStatuses, (group) => group._sum.total ?? 0),
        collectedOrders,
        awaiting: sumStatus(["PENDING"], (group) => group._sum.total ?? 0),
        awaitingOrders,
        cancelledValue: sumStatus(["CANCELLED"], (group) => group._sum.total ?? 0),
        cancelledOrders,
        totalSubtotal: sumStatus(
          [...lifetimeCollectedStatuses, "PENDING", "CANCELLED"],
          (group) => group._sum.subtotal ?? 0,
        ),
        totalDiscount: sumStatus(
          [...lifetimeCollectedStatuses, "PENDING", "CANCELLED"],
          (group) => group._sum.discount ?? 0,
        ),
        totalShipping: sumStatus(
          [...lifetimeCollectedStatuses, "PENDING", "CANCELLED"],
          (group) => group._sum.shipping ?? 0,
        ),
        codReceivable,
        codReceivableOrders,
      },
    },
    top: [...productTotals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    recent: orders.slice(0, 8).map((order) => ({
      id: order.id,
      number: order.number,
      customerName: order.customerName,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      units: order.items.reduce((sum, item) => sum + item.qty, 0),
    })),
    customers,
    reviews: {
      total: reviewGroups.reduce((sum, group) => sum + group._count._all, 0),
      approved,
      pending: reviewCounts.PENDING ?? 0,
      average: Math.round((approvedRating._avg.rating ?? 0) * 10) / 10,
    },
    feedbackNew,
    lowStock: (await listProducts("fa"))
      .filter((product) => product.stock <= 10)
      .map((product) => ({ slug: product.slug, name: product.name, stock: product.stock })),
    topCustomers: topCustomers
      .map((entry) => {
        const user = users.find((candidate) => candidate.id === entry.userId);
        return {
          name: user?.name ?? "—",
          email: user?.email ?? "",
          orders: entry._count._all,
          total: entry._sum.total ?? 0,
        };
      })
      .filter((entry) => entry.email),
  };
}


import { requireAdmin } from "@/src/lib/auth";
import AdminSidebar from "@/src/components/layout/AdminSidebar";
import Link from "next/link";

const formatRupiah = (value: number | string | null) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
};

const formatTanggal = (date: string) => {
  return new Date(date).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusLabel: Record<string, string> = {
  completed: "Selesai",
  pending: "Pending",
  cancelled: "Dibatalkan",
};

const statusStyle: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-red-100 text-red-700",
};

export default async function DashboardPage() {
  const { supabase, profile } = await requireAdmin();

  // Ambil jumlah seluruh produk
const { count: productCount, error: productCountError } =
  await supabase
    .from("products")
    .select("*", {
      count: "exact",
      head: true,
    });

// Ambil jumlah seluruh kategori
const { count: categoryCount, error: categoryCountError } =
  await supabase
    .from("categories")
    .select("*", {
      count: "exact",
      head: true,
    });

  // Ambil 5 transaksi terbaru
  const { data: transactions, error: transactionError } =
    await supabase
      .from("orders")
      .select("id, user_id, total, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5);

  // Ambil username kasir berdasarkan user_id transaksi
  const cashierIds = [
    ...new Set((transactions ?? []).map((item) => item.user_id)),
  ];

  let cashiers: { id: string; username: string }[] = [];

  if (cashierIds.length > 0) {
    const { data: cashierData } = await supabase
      .from("users")
      .select("id, username")
      .in("id", cashierIds);

    cashiers = cashierData ?? [];
  }

  // Gabungkan transaksi dengan nama kasir
  const recentTransactions = (transactions ?? []).map((item) => {
    const cashier = cashiers.find(
      (user) => user.id === item.user_id
    );

    return {
      ...item,
      cashierName: cashier?.username ?? "Tidak diketahui",
    };
  });

  return (
    <AdminSidebar>
      <main className="min-h-screen bg-slate-100 p-4 md:p-8">
        <div className="mx-auto max-w-6xl">

          {/* Header */}
          <p className="text-sm text-slate-500">
            POS App / Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-800">
            Dashboard Admin
          </h1>

          <p className="mt-3 text-slate-600">
            Selamat datang, {profile.username}!
          </p>

          {/* Dashboard Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">

<div className="rounded-xl bg-white p-6 shadow-sm">
  <p className="text-sm text-slate-500">
    Total Produk
  </p>

  <p className="mt-2 text-2xl font-bold text-slate-800">
    {productCountError ? "-" : productCount ?? 0}
  </p>
</div>

<div className="rounded-xl bg-white p-6 shadow-sm">
  <p className="text-sm text-slate-500">
    Total Kategori
  </p>

  <p className="mt-2 text-2xl font-bold text-slate-800">
    {categoryCountError ? "-" : categoryCount ?? 0}
  </p>
</div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Status Akun
              </p>
              <p className="mt-2 text-lg font-semibold text-green-700">
                Admin
              </p>
            </div>

          </div>

        {/* Riwayat Transaksi Terbaru */}
<div className="mt-8 overflow-hidden rounded-xl border border-stone-200/80 bg-white shadow-sm">
  <div className="flex flex-col gap-3 border-b border-stone-100 p-6 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-lg font-bold text-[#0D261C]">
        Riwayat Transaksi Terbaru
      </h2>
      <p className="mt-1 text-sm text-stone-500">
        Menampilkan maksimal 5 transaksi terakhir.
      </p>
    </div>

    <Link
      href="/transactions"
      className="text-sm font-semibold text-[#0D261C] hover:text-[#15382A]"
    >
      Lihat Semua Transaksi →
    </Link>
  </div>

  {transactionError ? (
    <div className="p-6 text-sm text-red-600">
      Gagal mengambil data transaksi.
    </div>
  ) : recentTransactions.length === 0 ? (
    <div className="p-8 text-center">
      <p className="font-medium text-stone-700">
        Belum ada transaksi
      </p>
      <p className="mt-1 text-sm text-stone-500">
        Transaksi yang dilakukan kasir akan muncul di sini.
      </p>
    </div>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#FAF8F3] text-stone-600">
          <tr>
            <th className="whitespace-nowrap px-5 py-4 font-semibold">
              No. Transaksi
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-semibold">
              Tanggal
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-semibold">
              Kasir
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-semibold">
              Total
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-semibold">
              Status
            </th>
            <th className="whitespace-nowrap px-5 py-4 text-center font-semibold">
              Detail
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-stone-100">
          {recentTransactions.map((transaction) => (
            <tr
              key={transaction.id}
              className="transition hover:bg-[#FAF8F3]/60"
            >
              <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#0D261C]">
                #{transaction.id}
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-stone-600">
                {formatTanggal(transaction.created_at)}
              </td>

              <td className="px-5 py-4 text-stone-700">
                {transaction.cashierName}
              </td>

              <td className="whitespace-nowrap px-5 py-4 font-semibold text-stone-800">
                {formatRupiah(Number(transaction.total))}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <span
                  className={
                    transaction.status === "completed"
                      ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800"
                      : transaction.status === "cancelled"
                        ? "rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700"
                        : "rounded-full bg-[#FAF4E4] px-3 py-1 text-xs font-medium text-[#8A5A00]"
                  }
                >
                  {transaction.status === "completed"
                    ? "Selesai"
                    : transaction.status === "cancelled"
                      ? "Dibatalkan"
                      : "Menunggu"}
                </span>
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-center">
                <Link
                  href={`/transactions/${transaction.id}`}
                  className="inline-block rounded-lg bg-[#0D261C] px-3.5 py-2 font-medium text-white transition hover:bg-[#15382A]"
                >
                  Lihat
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}

  <div className="border-t border-stone-100 px-6 py-4">
    <p className="text-xs text-stone-500">
      {recentTransactions.length} transaksi ditampilkan.
    </p>
  </div>
</div>
        </div>
      </main>
    </AdminSidebar>
  );
}

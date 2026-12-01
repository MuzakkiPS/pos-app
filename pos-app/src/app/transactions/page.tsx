
import Link from "next/link";
import { requireUser } from "@/src/lib/auth";
import AdminSidebar from "@/src/components/layout/AdminSidebar";
import CashierSidebar from "@/src/components/layout/TransactionSidebar";
import TransactionSidebar from "@/src/components/layout/TransactionSidebar";

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function TransactionsPage() {
  const { supabase, profile } = await requireUser();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      "id, user_id, total, cash_received, change_amount, status, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen bg-slate-100 p-6 md:p-8">
        <div className="mx-auto max-w-6xl rounded-xl bg-white p-6">
          <h1 className="text-2xl font-bold">Riwayat Transaksi</h1>
          <p className="mt-4 text-red-600">
            Gagal mengambil transaksi: {error.message}
          </p>
        </div>
      </main>
    );
  }

  const userIds = [...new Set((orders ?? []).map((order) => order.user_id))];

  let users: { id: string; username: string }[] = [];

  if (userIds.length > 0) {
    const { data, error: usersError } = await supabase
      .from("users")
      .select("id, username")
      .in("id", userIds);

    if (usersError) {
      return (
        <main className="min-h-screen bg-slate-100 p-6">
          <p className="text-red-600">
            Gagal mengambil informasi kasir: {usersError.message}
          </p>
        </main>
      );
    }

    users = data ?? [];
  }

  const cashierMap = new Map(
    users.map((user) => [user.id, user.username])
  );

  const totalSales = (orders ?? [])
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + Number(order.total), 0);

  return (
    <TransactionSidebar>
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
  <div className="mx-auto max-w-6xl">
    <div className="mb-6">
      <p className="mt-0 text-sm text-stone-500">
        KasirKu / Transaksi
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D261C]">
        Riwayat Transaksi
      </h1>

      <p className="mt-2 text-stone-600">
        {profile.role === "admin"
          ? "Menampilkan seluruh transaksi dari semua kasir."
          : "Menampilkan riwayat transaksi yang kamu lakukan."}
      </p>
    </div>

    <div className="mb-6 grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm">
        <p className="text-sm text-stone-500">Jumlah Transaksi</p>
        <p className="mt-2 text-2xl font-bold text-[#0D261C]">
          {(orders ?? []).length}
        </p>
      </div>

      <div className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm">
        <p className="text-sm text-stone-500">Total Penjualan Selesai</p>
        <p className="mt-2 text-2xl font-bold text-green-700">
          {formatRupiah(totalSales)}
        </p>
      </div>
    </div>

    <section className="overflow-hidden rounded-xl border border-stone-200/80 bg-white shadow-sm">
      <div className="border-b border-stone-100 p-5">
        <h2 className="font-bold text-[#0D261C]">
          Daftar Transaksi
        </h2>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="p-10 text-center">
          <p className="font-medium text-stone-700">
            Belum ada transaksi.
          </p>
          <p className="mt-2 text-sm text-stone-500">
            Transaksi yang berhasil dilakukan akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F3] text-stone-600">
              <tr>
                <th className="px-5 py-4 font-semibold">No. Transaksi</th>
                <th className="px-5 py-4 font-semibold">Tanggal</th>
                <th className="px-5 py-4 font-semibold">Kasir</th>
                <th className="px-5 py-4 font-semibold">Total</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                {profile.role === "admin" && (
                  <th className="px-5 py-4 text-center font-semibold">Detail</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-[#FAF8F3]/60"
                >
                  <td className="px-5 py-4 font-semibold text-[#0D261C]">
                    #{order.id}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-stone-600">
                    {formatDate(order.created_at)}
                  </td>

                  <td className="px-5 py-4 text-stone-700">
                    {cashierMap.get(order.user_id) ?? "Tidak diketahui"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-stone-800">
                    {formatRupiah(Number(order.total))}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={
                        order.status === "completed"
                          ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800"
                          : order.status === "cancelled"
                            ? "rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700"
                            : "rounded-full bg-[#FAF4E4] px-3 py-1 text-xs font-medium text-[#8A5A00]"
                      }
                    >
                      {order.status === "completed"
                        ? "Selesai"
                        : order.status === "cancelled"
                          ? "Dibatalkan"
                          : "Menunggu"}
                    </span>
                  </td>

                  {profile.role === "admin" && (
                    <td className="px-5 py-4 text-center">
                      <Link
                        href={`/transactions/${order.id}`}
                        className="inline-block rounded-lg bg-[#0D261C] px-3.5 py-2 font-medium text-white transition hover:bg-[#15382A]"
                      >
                        Lihat
                      </Link>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
</main>
 </TransactionSidebar>
  );
}

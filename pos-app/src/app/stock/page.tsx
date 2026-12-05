
import { requireAdmin } from "@/src/lib/auth";
import TransactionSidebar from "@/src/components/layout/TransactionSidebar";
import StockManagement from "@/src/components/stock/StockManagement";

export default async function StockPage() {
  const { supabase } = await requireAdmin();

  const [productsResult, movementsResult] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, stock, track_stock")
      .order("name"),

    supabase
      .from("stock_movements")
      .select(`
        id,
        product_id,
        user_id,
        type,
        quantity,
        stock_before,
        stock_after,
        note,
        created_at
      `)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (productsResult.error || movementsResult.error) {
    return (
      <TransactionSidebar>
        <main className="min-h-screen bg-slate-100 p-6 md:p-8">
          <div className="mx-auto max-w-6xl rounded-xl bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-red-700">
              Gagal Memuat Manajemen Stok
            </h1>

            <p className="mt-3 text-sm text-red-600">
              {productsResult.error?.message ??
                movementsResult.error?.message}
            </p>
          </div>
        </main>
      </TransactionSidebar>
    );
  }

  const allProducts = productsResult.data ?? [];
  const products = allProducts.filter(
    (product) => product.track_stock
  );

  const movements = movementsResult.data ?? [];

  const productIds = [
    ...new Set(movements.map((movement) => movement.product_id)),
  ];

  const userIds = [
    ...new Set(
      movements
        .map((movement) => movement.user_id)
        .filter((id): id is string => id !== null)
    ),
  ];

  const [movementProductsResult, usersResult] = await Promise.all([
    productIds.length > 0
      ? supabase
          .from("products")
          .select("id, name")
          .in("id", productIds)
      : Promise.resolve({ data: [], error: null }),

    userIds.length > 0
      ? supabase
          .from("users")
          .select("id, username")
          .in("id", userIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (movementProductsResult.error || usersResult.error) {
    return (
      <TransactionSidebar>
        <main className="min-h-screen bg-slate-100 p-6 md:p-8">
          <div className="mx-auto max-w-6xl rounded-xl bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-red-700">
              Gagal Memuat Riwayat Stok
            </h1>

            <p className="mt-3 text-sm text-red-600">
              {movementProductsResult.error?.message ??
                usersResult.error?.message}
            </p>
          </div>
        </main>
      </TransactionSidebar>
    );
  }

  const productNames = new Map(
    (movementProductsResult.data ?? []).map((product) => [
      product.id,
      product.name,
    ])
  );

  const usernames = new Map(
    (usersResult.data ?? []).map((user) => [
      user.id,
      user.username,
    ])
  );

  const history = movements.map((movement) => ({
    ...movement,
    product_name:
      productNames.get(movement.product_id) ?? "Produk tidak ditemukan",
    username: movement.user_id
      ? usernames.get(movement.user_id) ?? "Pengguna tidak diketahui"
      : "Pengguna tidak diketahui",
  }));

  return (
    <TransactionSidebar>
      <main className="min-h-screen bg-slate-100 p-6 md:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-sm text-stone-500">
              KasirKu / Manajemen Stok
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D261C]">
              Manajemen Stok
            </h1>

            <p className="mt-2 text-stone-600">
              Kelola stok masuk, stok keluar, dan penyesuaian stok produk.
            </p>
          </div>

          <StockManagement
            products={products}
            history={history}
          />
        </div>
      </main>
    </TransactionSidebar>
  );
}

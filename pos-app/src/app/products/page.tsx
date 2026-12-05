
import Link from "next/link";
import { requireAdmin } from "@/src/lib/auth";
import DeleteProductButton from "@/src/components/products/DeleteProductButton";
import TransactionSidebar from "@/src/components/layout/TransactionSidebar";

export default async function ProductsPage() {
  const { supabase } = await requireAdmin();

  const { data: products, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      photo,
      price,
      is_available,
      track_stock,
      stock,
      categories (
        name
      )
    `)
    .order("id", { ascending: false });

  if (error) {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold">
          Daftar Produk
        </h1>

        <p className="mt-4 text-red-600">
          Gagal mengambil data produk: {error.message}
        </p>
      </main>
    );
  }

  return (
    <TransactionSidebar>
      <main className="min-h-screen bg-slate-100 p-6 md:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-stone-500">
                KasirKu / Produk
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D261C]">
                Daftar Produk
              </h1>

              <p className="mt-2 text-stone-600">
                Kelola menu makanan dan minuman.
              </p>
            </div>

            <Link
              href="/products/create"
              className="rounded-lg bg-[#0D261C] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#15382A]"
            >
              + Tambah Produk
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="mt-8 rounded-xl border border-stone-200/80 bg-white p-10 text-center shadow-sm">
              <h2 className="text-lg font-semibold text-[#0D261C]">
                Belum ada produk
              </h2>

              <p className="mt-2 text-stone-500">
                Tambahkan produk pertama untuk mulai membangun katalog menu.
              </p>

              <Link
                href="/products/create"
                className="mt-5 inline-block rounded-lg bg-[#0D261C] px-5 py-3 font-medium text-white transition hover:bg-[#15382A]"
              >
                Tambah Produk Pertama
              </Link>
            </div>
          ) : (
            <div className="mt-8 overflow-x-auto rounded-xl border border-stone-200/80 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF8F3] text-stone-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Produk</th>
                    <th className="px-5 py-4 font-semibold">Kategori</th>
                    <th className="px-5 py-4 font-semibold">Harga</th>
                    <th className="px-5 py-4 font-semibold">Manajemen Stok</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {products.map((product) => {
                    const category = Array.isArray(product.categories)
                      ? product.categories[0]
                      : product.categories;

                    const photoUrl = product.photo
                      ? supabase.storage
                          .from("product-images")
                          .getPublicUrl(product.photo).data.publicUrl
                      : null;

                    return (
                      <tr
                        key={product.id}
                        className="transition hover:bg-[#FAF8F3]/60"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {photoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={photoUrl}
                                alt={product.name}
                                className="h-14 w-14 rounded-lg border border-stone-200/70 object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#FAF8F3] text-xs text-stone-400">
                                No foto
                              </div>
                            )}

                            <span className="font-medium text-stone-800">
                              {product.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-stone-600">
                          {category?.name ?? "-"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-medium text-stone-700">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(Number(product.price))}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          {!product.track_stock ? (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                              Tidak digunakan
                            </span>
                          ) : product.stock === 0 ? (
                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                              Stok habis
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
                              {product.stock} unit
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={
                              product.is_available
                                ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800"
                                : "rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700"
                            }
                          >
                            {product.is_available
                              ? "Tersedia"
                              : "Tidak tersedia"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/products/${product.id}/edit`}
                              className="rounded-md border border-[#E2CFA0] bg-[#FAF4E4] px-3 py-2 font-medium text-[#8A5A00] transition hover:bg-[#EFE3C2]"
                            >
                              Edit
                            </Link>

                            <DeleteProductButton
                              id={product.id}
                              name={product.name}
                              photo={product.photo}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </TransactionSidebar>
  );
}

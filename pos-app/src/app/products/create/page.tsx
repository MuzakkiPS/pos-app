
import Link from "next/link";
import { requireAdmin } from "@/src/lib/auth";
import ProductForm from "@/src/components/products/ProductForm";
import TransactionSidebar from "@/src/components/layout/TransactionSidebar";

export default async function CreateProductPage() {
  const { supabase } = await requireAdmin();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  if (error) {
    return (
      <main className="p-8">
        <p className="text-red-600">
          Gagal mengambil kategori: {error.message}
        </p>
      </main>
    );
  }

  return (
    <TransactionSidebar>
      <main className="min-h-screen bg-white p-6 md:p-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/products"
            className="inline-flex items-center text-sm font-medium text-[#0D261C] transition hover:text-[#8A5A00] hover:underline"
          >
            ← Kembali ke Produk
          </Link>

          <div className="mt-5">
            <p className="text-sm text-stone-500">
              KasirKu / Produk / Tambah
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D261C]">
              Tambah Produk
            </h1>

            <p className="mt-2 text-stone-600">
              Masukkan informasi menu dan foto produk.
            </p>
          </div>

          <div className="mt-8 rounded-xl border border-stone-200/80 bg-white p-6 shadow-sm">
            {categories && categories.length > 0 ? (
              <ProductForm categories={categories} />
            ) : (
              <div className="rounded-lg border border-[#E2CFA0] bg-[#FAF4E4] p-4 text-sm text-[#8A5A00]">
                Belum ada kategori. Tambahkan kategori terlebih dahulu di halaman
                <Link
                  href="/categories"
                  className="ml-1 font-semibold text-[#0D261C] underline"
                >
                  Kelola Kategori
                </Link>
                .
              </div>
            )}
          </div>
        </div>
      </main>
    </TransactionSidebar>
  );
}

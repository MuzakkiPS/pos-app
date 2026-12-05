
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";

type Product = {
  id: number;
  name: string;
  stock: number;
  track_stock: boolean;
};

type StockType = "in" | "out" | "adjustment";

type HistoryItem = {
  id: number;
  product_id: number;
  user_id: string | null;
  type: string;
  quantity: number;
  stock_before: number;
  stock_after: number;
  note: string | null;
  created_at: string;
  product_name: string;
  username: string;
};

type Props = {
  products: Product[];
  history: HistoryItem[];
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default function StockManagement({ products, history }: Props) {
  const router = useRouter();

  const [productId, setProductId] = useState("");
  const [type, setType] = useState<StockType>("in");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const selectedProduct = products.find(
    (product) => String(product.id) === productId
  );

  const totalProducts = products.length;

  const outOfStock = products.filter(
    (product) => product.stock === 0
  ).length;

  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock <= 5
  ).length;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");

    if (!productId) {
      setErrorMessage("Silakan pilih produk terlebih dahulu.");
      return;
    }

    const numericQuantity = Number(quantity);

    if (
      quantity.trim() === "" ||
      !Number.isInteger(numericQuantity) ||
      numericQuantity < 0
    ) {
      setErrorMessage("Jumlah stok harus berupa bilangan bulat nol atau lebih.");
      return;
    }

    if (type !== "adjustment" && numericQuantity === 0) {
      setErrorMessage("Jumlah stok harus lebih dari 0.");
      return;
    }

    if (!note.trim()) {
      setErrorMessage("Alasan perubahan stok wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.rpc(
        "manage_product_stock",
        {
          p_product_id: Number(productId),
          p_type: type,
          p_quantity: numericQuantity,
          p_note: note.trim(),
        }
      );

      if (error) throw error;

      const result = data as {
        product_name: string;
        stock_before: number;
        stock_after: number;
      };

      setMessage(
        `Stok ${result.product_name} berhasil diperbarui dari ${result.stock_before} menjadi ${result.stock_after} unit.`
      );

      setQuantity("");
      setNote("");

      router.refresh();
    } catch (error) {
      const errorText =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memperbarui stok.";

      setErrorMessage(errorText);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Ringkasan Stok */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">
            Produk dengan Manajemen Stok
          </p>

          <p className="mt-2 text-3xl font-bold text-[#0D261C]">
            {totalProducts}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">
            Stok Menipis
          </p>

          <p className="mt-2 text-3xl font-bold text-amber-600">
            {lowStock}
          </p>

          <p className="mt-1 text-xs text-stone-500">
            Stok 1 sampai 5 unit
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">
            Stok Habis
          </p>

          <p className="mt-2 text-3xl font-bold text-red-600">
            {outOfStock}
          </p>
        </div>
      </div>

      {/* Form Perubahan Stok */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#0D261C]">
            Kelola Stok Produk
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            Catat setiap perubahan jumlah stok produk.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Belum ada produk yang menggunakan manajemen stok.
            Aktifkan manajemen stok melalui halaman Produk terlebih dahulu.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="stockProduct"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Pilih Produk
              </label>

              <select
                id="stockProduct"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                disabled={loading}
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
              >
                <option value="">Pilih produk</option>

                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} — Stok: {product.stock}
                  </option>
                ))}
              </select>

              {selectedProduct && (
                <p className="mt-2 text-sm text-stone-500">
                  Stok saat ini:{" "}
                  <span className="font-semibold text-[#0D261C]">
                    {selectedProduct.stock} unit
                  </span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="stockType"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Jenis Perubahan
              </label>

              <select
                id="stockType"
                value={type}
                onChange={(e) => {
                  setType(e.target.value as StockType);
                  setQuantity("");
                }}
                disabled={loading}
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
              >
                <option value="in">Stok Masuk</option>
                <option value="out">Stok Keluar</option>
                <option value="adjustment">Penyesuaian Stok</option>
              </select>

              <p className="mt-2 text-xs text-stone-500">
                {type === "in"
                  ? "Jumlah yang dimasukkan akan ditambahkan ke stok saat ini."
                  : type === "out"
                    ? "Jumlah yang dimasukkan akan dikurangi dari stok saat ini."
                    : "Masukkan jumlah stok fisik sebenarnya setelah penghitungan."}
              </p>
            </div>

            <div>
              <label
                htmlFor="stockQuantity"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                {type === "adjustment"
                  ? "Jumlah Stok Fisik"
                  : "Jumlah Stok"}
              </label>

              <input
                id="stockQuantity"
                type="number"
                min="0"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={
                  type === "adjustment"
                    ? "Contoh: 45"
                    : "Contoh: 10"
                }
                required
                disabled={loading}
                className="w-full rounded-lg border border-stone-300 px-4 py-3 text-stone-900 outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
              />
            </div>

            <div>
              <label
                htmlFor="stockNote"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Keterangan / Alasan
              </label>

              <textarea
                id="stockNote"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  type === "in"
                    ? "Contoh: Pembelian persediaan baru"
                    : type === "out"
                      ? "Contoh: Produk rusak"
                      : "Contoh: Penyesuaian berdasarkan stok fisik"
                }
                rows={3}
                maxLength={500}
                required
                disabled={loading}
                className="w-full resize-y rounded-lg border border-stone-300 px-4 py-3 text-stone-900 outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {errorMessage}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || products.length === 0}
              className="rounded-lg bg-[#0D261C] px-5 py-3 font-semibold text-white transition hover:bg-[#15382A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan Stok"}
            </button>
          </form>
        )}
      </section>

      {/* Riwayat Stok */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 p-6">
          <h2 className="text-xl font-bold text-[#0D261C]">
            Riwayat Perubahan Stok
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            Menampilkan maksimal 50 perubahan stok terbaru.
          </p>
        </div>

        {history.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-stone-700">
              Belum ada riwayat perubahan stok.
            </p>

            <p className="mt-2 text-sm text-stone-500">
              Perubahan stok yang dilakukan nantinya akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F3] text-stone-600">
                <tr>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Tanggal
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Produk
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Jenis
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Perubahan
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Stok Sebelum
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Stok Sesudah
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Keterangan
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Admin
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-100">
                {history.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-[#FAF8F3]/60"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-stone-600">
                      {formatDate(item.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium text-stone-800">
                      {item.product_name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={
                          item.type === "in"
                            ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800"
                            : item.type === "out"
                              ? "rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700"
                              : "rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800"
                        }
                      >
                        {item.type === "in"
                          ? "Stok Masuk"
                          : item.type === "out"
                            ? "Stok Keluar"
                            : "Penyesuaian"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-stone-700">
                      {item.type === "in"
                        ? `+${item.quantity}`
                        : item.type === "out"
                          ? `-${item.quantity}`
                          : item.quantity}
                      {" "}unit
                    </td>

                    <td className="px-5 py-4 text-stone-600">
                      {item.stock_before}
                    </td>

                    <td className="px-5 py-4 font-semibold text-stone-800">
                      {item.stock_after}
                    </td>

                    <td className="min-w-48 px-5 py-4 text-stone-600">
                      {item.note ?? "-"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-stone-600">
                      {item.username}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

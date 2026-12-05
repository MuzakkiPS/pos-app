
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";

type Category = {
  id: number;
  name: string;
};

type Product = {
  id: number;
  name: string;
  category_id: number;
  photo: string | null;
  price: number;
  is_available: boolean;
  track_stock: boolean;
  stock: number;
};

type Props = {
  categories: Category[];
  product?: Product;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProductForm({ categories, product }: Props) {
  const router = useRouter();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");

  const [categoryId, setCategoryId] = useState(
    product ? String(product.category_id) : ""
  );

  const [price, setPrice] = useState(
    product ? String(product.price) : ""
  );

  const [isAvailable, setIsAvailable] = useState(
    product?.is_available ?? true
  );

  // Pengaturan manajemen stok
  const [trackStock, setTrackStock] = useState(
    product?.track_stock ?? false
  );

  const [stock, setStock] = useState(
    String(product?.stock ?? 0)
  );

  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(photo);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  const existingPhotoUrl = product?.photo
    ? createClient()
        .storage.from("product-images")
        .getPublicUrl(product.photo).data.publicUrl
    : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericCategoryId = Number(categoryId);
    const numericStock = Number(stock);

    if (!trimmedName) {
      setErrorMessage("Nama produk wajib diisi.");
      return;
    }

    if (
      !categoryId ||
      !categories.some((c) => c.id === numericCategoryId)
    ) {
      setErrorMessage("Silakan pilih kategori yang valid.");
      return;
    }

    if (
      price.trim() === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      setErrorMessage("Harga harus berupa angka nol atau lebih.");
      return;
    }

    // Validasi stok awal hanya ketika membuat produk baru
    if (!isEditing && trackStock) {
      if (
        stock.trim() === "" ||
        !Number.isInteger(numericStock) ||
        numericStock < 0
      ) {
        setErrorMessage(
          "Stok awal harus berupa bilangan bulat nol atau lebih."
        );
        return;
      }
    }

    if (photo && !ALLOWED_TYPES.includes(photo.type)) {
      setErrorMessage("Format foto harus JPG, PNG, atau WebP.");
      return;
    }

    if (photo && photo.size > MAX_FILE_SIZE) {
      setErrorMessage("Ukuran foto maksimal 5 MB.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    let uploadedPath: string | null = null;
    let oldPhotoPath: string | null = null;

    try {
      if (photo) {
        const safeName = photo.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const filePath = `${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, photo, {
            cacheControl: "3600",
            contentType: photo.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        uploadedPath = filePath;
      }

      const values = {
        name: trimmedName,
        category_id: numericCategoryId,
        price: numericPrice,
        is_available: isAvailable,
        track_stock: trackStock,

        // Stok awal hanya diisi ketika membuat produk baru.
        // Saat edit, stok dikelola melalui halaman Manajemen Stok.
        ...(!isEditing
          ? { stock: trackStock ? numericStock : 0 }
          : {}),

        ...(uploadedPath ? { photo: uploadedPath } : {}),
      };

      if (isEditing && product) {
        const { error: updateError } = await supabase
          .from("products")
          .update(values)
          .eq("id", product.id);

        if (updateError) throw updateError;

        if (uploadedPath && product.photo) {
          oldPhotoPath = product.photo;
        }
      } else {
        const { error: insertError } = await supabase
          .from("products")
          .insert(values);

        if (insertError) throw insertError;
      }

      if (oldPhotoPath) {
        const { error: removeOldError } = await supabase.storage
          .from("product-images")
          .remove([oldPhotoPath]);

        if (removeOldError) {
          console.error(
            "Foto lama gagal dihapus:",
            removeOldError.message
          );
        }
      }

      router.push("/products");
      router.refresh();
    } catch (error) {
      if (uploadedPath) {
        await supabase.storage
          .from("product-images")
          .remove([uploadedPath]);
      }

      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan.";

      setErrorMessage(`Gagal menyimpan produk: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Nama Produk */}
      <div>
        <label
          htmlFor="productName"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Nama Produk
        </label>

        <input
          id="productName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Nasi Goreng"
          maxLength={150}
          required
          disabled={loading}
          className="w-full rounded-lg border border-stone-300 px-4 py-3 text-stone-900 outline-none transition focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
        />
      </div>

      {/* Kategori */}
      <div>
        <label
          htmlFor="category"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Kategori
        </label>

        <select
          id="category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          disabled={loading}
          className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
        >
          <option value="">Pilih kategori</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Harga */}
      <div>
        <label
          htmlFor="price"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Harga (Rp)
        </label>

        <input
          id="price"
          type="number"
          min="0"
          step="1"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Contoh: 15000"
          required
          disabled={loading}
          className="w-full rounded-lg border border-stone-300 px-4 py-3 text-stone-900 outline-none transition focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
        />
      </div>

      {/* Manajemen Stok */}
      <div className="rounded-lg border border-[#E6DFC8] bg-[#FAF8F3] p-4">
        <div className="flex items-start gap-3">
          <input
            id="trackStock"
            type="checkbox"
            checked={trackStock}
            onChange={(e) => setTrackStock(e.target.checked)}
            disabled={loading}
            className="mt-1 h-4 w-4 rounded border-stone-300 accent-[#0D261C]"
          />

          <div>
            <label
              htmlFor="trackStock"
              className="cursor-pointer text-sm font-semibold text-[#0D261C]"
            >
              Gunakan Manajemen Stok
            </label>

            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Aktifkan jika produk ini perlu dipantau jumlah stoknya.
            </p>
          </div>
        </div>

        {trackStock && (
          <div className="mt-4 border-t border-[#E6DFC8] pt-4">
            {isEditing ? (
              <div>
                <label className="mb-2 block text-sm font-medium text-stone-700">
                  Stok Saat Ini
                </label>

                <div className="rounded-lg border border-stone-200 bg-stone-100 px-4 py-3 font-semibold text-stone-700">
                  {product?.stock ?? 0} unit
                </div>

                <p className="mt-2 text-xs leading-relaxed text-stone-500">
                  Jumlah stok tidak diubah melalui form edit produk.
                  Gunakan halaman Manajemen Stok untuk menambah,
                  mengurangi, atau menyesuaikan stok.
                </p>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Stok Awal
                </label>

                <input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Contoh: 50"
                  disabled={loading}
                  className="w-full rounded-lg border border-stone-300 px-4 py-3 text-stone-900 outline-none transition focus:border-[#0D261C] focus:ring-2 focus:ring-[#0D261C]/15 disabled:bg-stone-100"
                />

                <p className="mt-2 text-xs text-stone-500">
                  Masukkan jumlah stok awal produk. Isi 0 jika
                  produk belum memiliki stok.
                </p>
              </div>
            )}
          </div>
        )}

        {!trackStock && (
          <p className="mt-3 rounded-md bg-white p-3 text-xs text-stone-500">
            Produk ini tidak menggunakan pelacakan stok dan
            dapat dijual tanpa pemeriksaan jumlah stok.
          </p>
        )}
      </div>

      {/* Foto Produk */}
      <div>
        <label
          htmlFor="photo"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Foto Produk (opsional, maksimal 5 MB)
        </label>

        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={loading}
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
          className="w-full rounded-lg border border-stone-300 bg-white p-3 text-sm text-stone-700 file:mr-4 file:rounded-md file:border-0 file:bg-[#EFE9D8] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0D261C] hover:file:bg-[#E4DCC4]"
        />

        {(preview || existingPhotoUrl) && (
          <div className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview ?? existingPhotoUrl ?? ""}
              alt="Pratinjau foto produk"
              className="h-40 w-40 rounded-lg border border-stone-200 object-cover"
            />

            {photo && (
              <button
                type="button"
                onClick={() => setPhoto(null)}
                disabled={loading}
                className="mt-2 block text-sm font-medium text-red-600 transition hover:text-red-700 hover:underline"
              >
                Batalkan foto baru
              </button>
            )}
          </div>
        )}
      </div>

      {/* Status Ketersediaan */}
      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#E6DFC8] bg-[#FAF8F3] p-4 transition hover:bg-[#F5F1E6]">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
          disabled={loading}
          className="h-4 w-4 rounded border-stone-300 accent-[#0D261C]"
        />

        <span className="text-sm font-medium text-[#0D261C]">
          Produk tersedia untuk dijual
        </span>
      </label>

      {/* Pesan Error */}
      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {/* Tombol */}
      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#0D261C] px-5 py-3 font-semibold text-white transition hover:bg-[#15382A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Tambah Produk"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/products")}
          disabled={loading}
          className="rounded-lg border border-stone-300 px-5 py-3 font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
        >
          Batal
        </button>
      </div>
    </form>
  );
}

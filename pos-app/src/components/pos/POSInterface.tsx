"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  photo: string | null;
  track_stock: boolean;
  stock: number;
};

type CartItem = {
  product: Product;
  quantity: number;
};

type Props = {
  products: Product[];
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

// Jarak geser (px) minimal agar bottom sheet tertutup saat handle dilepas
const SWIPE_CLOSE_THRESHOLD = 100;

// Nilai default filter kategori
const ALL_CATEGORIES = "ALL";

// Kategori kosong/null dikelompokkan agar tidak hilang dari filter
const getCategory = (product: Product) =>
  product.category?.trim() || "Lainnya";

export default function POSInterface({ products }: Props) {
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cash, setCash] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [receipt, setReceipt] = useState<{
    id: number;
    total: number;
    cash: number;
    change: number;
  } | null>(null);

  // --- State filter kategori (Custom Dropdown) ---
  const [selectedCategory, setSelectedCategory] =
    useState<string>(ALL_CATEGORIES);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // --- State UI bottom sheet (mobile) ---
  const [cartOpen, setCartOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [badgeBump, setBadgeBump] = useState(false);

  const dragStartYRef = useRef(0);
  const prevTotalItemsRef = useRef(0);

  const total = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [cart]
  );

  // Total jumlah item di keranjang (hanya turunan dari `cart`)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cashAmount = Number(cash);
  const change = cashAmount - total;

  // Kategori unik + jumlah produk per kategori (urut abjad)
  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      const category = getCategory(product);
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }

    const sorted = Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b, "id"))
      .map(([value, count]) => ({ value, label: value, count }));

    return [
      {
        value: ALL_CATEGORIES,
        label: "Semua Kategori",
        count: products.length,
      },
      ...sorted,
    ];
  }, [products]);

  // Jika kategori terpilih sudah tidak ada di `products` terbaru,
  // langsung dianggap "Semua" saat render (tanpa kedip / daftar kosong).
  const activeCategory = categoryOptions.some(
    (option) => option.value === selectedCategory
  )
    ? selectedCategory
    : ALL_CATEGORIES;

  const activeCategoryOption =
    categoryOptions.find((opt) => opt.value === activeCategory) ??
    categoryOptions[0];

  // Sinkronkan state agar benar-benar kembali ke default
  useEffect(() => {
    if (selectedCategory !== activeCategory) {
      setSelectedCategory(ALL_CATEGORIES);
    }
  }, [selectedCategory, activeCategory]);

  // Tutup dropdown saat klik/sentuh di luar area dropdown
  useEffect(() => {
    if (!dropdownOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [dropdownOpen]);

  // Produk yang ditampilkan sesuai filter
  const filteredProducts = useMemo(
    () =>
      activeCategory === ALL_CATEGORIES
        ? products
        : products.filter((product) => getCategory(product) === activeCategory),
    [products, activeCategory]
  );

  // Tutup dropdown atau bottom sheet dengan tombol Escape (prioritas dropdown dulu)
  useEffect(() => {
    if (!cartOpen && !dropdownOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dropdownOpen) {
          setDropdownOpen(false);
        } else if (cartOpen) {
          setCartOpen(false);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, dropdownOpen]);

  // Efek "pop" singkat pada badge saat jumlah item bertambah
  useEffect(() => {
    const increased = totalItems > prevTotalItemsRef.current;
    prevTotalItemsRef.current = totalItems;

    if (!increased) {
      setBadgeBump(false);
      return;
    }

    setBadgeBump(true);
    const timer = setTimeout(() => setBadgeBump(false), 180);
    return () => clearTimeout(timer);
  }, [totalItems]);


    function addProduct(product: Product) {
  const existing = cart.find(
    (item) => item.product.id === product.id
  );

  // Produk dengan stok aktif tidak boleh melebihi stok tersedia.
  if (
    product.track_stock &&
    (existing?.quantity ?? 0) >= product.stock
  ) {
    setErrorMessage(
      `Stok ${product.name} tidak mencukupi. Stok tersedia: ${product.stock}.`
    );
    return;
  }

  setReceipt(null);
  setMessage("");
  setErrorMessage("");

  setCart((current) => {
    const existingItem = current.find(
      (item) => item.product.id === product.id
    );

    if (existingItem) {
      return current.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...current, { product, quantity: 1 }];
  });
}

function updateQuantity(productId: number, amount: number) {
  const existing = cart.find(
    (item) => item.product.id === productId
  );

  if (!existing) return;

  // Cegah jumlah keranjang melebihi stok tersedia.
  if (
    amount > 0 &&
    existing.product.track_stock &&
    existing.quantity >= existing.product.stock
  ) {
    setErrorMessage(
      `Stok ${existing.product.name} tidak mencukupi.`
    );
    return;
  }

  setErrorMessage("");
  setReceipt(null);

  setCart((current) =>
    current
      .map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter((item) => item.quantity > 0)
  );
}

  function removeItem(productId: number) {
    setReceipt(null);
    setCart((current) =>
      current.filter((item) => item.product.id !== productId)
    );
  }

  async function handleCheckout() {
    setErrorMessage("");
    setMessage("");
    setReceipt(null);

    if (cart.length === 0) {
      setErrorMessage("Keranjang masih kosong.");
      return;
    }

    if (
      cash.trim() === "" ||
      !Number.isSafeInteger(cashAmount) ||
      cashAmount < total
    ) {
      setErrorMessage("Uang pembayaran tidak mencukupi.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.rpc("create_pos_order", {
        p_items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        p_cash_received: cashAmount,
      });

      if (error) throw error;

      const result = data as {
        order_id: number;
        total: number;
        cash_received: number;
        change_amount: number;
      };

      setReceipt({
        id: result.order_id,
        total: Number(result.total),
        cash: Number(result.cash_received),
        change: Number(result.change_amount),
      });

      setCart([]);
      setCash("");
      setMessage("Transaksi berhasil disimpan.");

      // Ambil ulang data produk agar stok terbaru ditampilkan.
router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Transaksi gagal diproses."
      );
    } finally {
      setLoading(false);
    }
  }

  // --- Gestur geser ke bawah pada handle bottom sheet ---
  function handleDragStart(e: ReactPointerEvent<HTMLDivElement>) {
    dragStartYRef.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  }

  function handleDragMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    // Hanya boleh digeser ke bawah
    setDragY(Math.max(0, e.clientY - dragStartYRef.current));
  }

  function handleDragEnd(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const shouldClose = dragY > SWIPE_CLOSE_THRESHOLD;
    setDragging(false);
    setDragY(0);
    if (shouldClose) setCartOpen(false);
  }

  function handleDragCancel() {
    setDragging(false);
    setDragY(0);
  }

  return (
    <>
      {/* pb-28 memberi ruang agar konten tidak tertutup sticky bar di mobile */}
      <div className="grid gap-6 pb-28 lg:grid-cols-[1.5fr_1fr] lg:pb-0">
        {/* Daftar Menu */}
        <section className="rounded-xl border border-stone-200/80 bg-white p-4 shadow-sm sm:p-5">
          {/* Header: judul + custom dropdown filter kategori */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-[#0D261C]">Daftar Menu</h2>

            {products.length > 0 && (
              <div ref={dropdownRef} className="relative w-full sm:w-60">
                <span id="category-filter-label" className="sr-only">
                  Filter menu berdasarkan kategori
                </span>

                {/* Trigger Button */}
                <button
                  type="button"
                  aria-labelledby="category-filter-label"
                  aria-haspopup="listbox"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-[#FAF8F3] px-3.5 text-sm font-medium text-[#0D261C] transition hover:border-[#C9972C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D261C]/20 motion-reduce:transition-none ${
                    dropdownOpen
                      ? "border-[#0D261C] ring-2 ring-[#0D261C]/15"
                      : "border-stone-300"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate">{activeCategoryOption.label}</span>
                    <span className="shrink-0 rounded-full bg-[#0D261C]/10 px-2 py-0.5 text-xs font-semibold text-[#0D261C]">
                      {activeCategoryOption.count}
                    </span>
                  </span>

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 motion-reduce:transition-none ${
                      dropdownOpen ? "rotate-180 text-[#0D261C]" : ""
                    }`}
                  >
                    <path d="M5 7.5l5 5 5-5" />
                  </svg>
                </button>

                {/* Popover Listbox Menu */}
                <ul
                  role="listbox"
                  aria-labelledby="category-filter-label"
                  className={`absolute left-0 right-0 top-full z-20 mt-2 max-h-64 origin-top overflow-y-auto rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg shadow-stone-900/10 transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none ${
                    dropdownOpen
                      ? "visible scale-100 translate-y-0 opacity-100"
                      : "invisible pointer-events-none scale-95 -translate-y-1 opacity-0"
                  }`}
                >
                  {categoryOptions.map((option) => {
                    const isSelected = option.value === activeCategory;

                    return (
                      <li
                        key={option.value}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(option.value);
                            setDropdownOpen(false);
                          }}
                          className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors motion-reduce:transition-none ${
                            isSelected
                              ? "bg-[#0D261C] font-semibold text-[#E5B94C]"
                              : "text-[#0D261C] hover:bg-[#FAF8F3]"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {isSelected && (
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4 shrink-0 text-[#E5B94C]"
                              >
                                <path d="M4.5 10.5l3.5 3.5 7.5-7.5" />
                              </svg>
                            )}
                            <span className="truncate">{option.label}</span>
                          </span>

                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                              isSelected
                                ? "bg-white/15 text-[#E5B94C]"
                                : "bg-stone-100 text-stone-600"
                            }`}
                          >
                            {option.count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {products.length === 0 ? (
            <p className="mt-6 rounded-lg border border-dashed border-stone-300 bg-[#FAF8F3]/60 p-6 text-center text-sm text-stone-500">
              Belum ada produk yang tersedia untuk dijual.
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="mt-6 rounded-lg border border-dashed border-stone-300 bg-[#FAF8F3]/60 p-6 text-center text-sm text-stone-500">
              Tidak ada produk pada kategori ini.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
             {filteredProducts.map((product) => {
  const inCartQty =
    cart.find((item) => item.product.id === product.id)?.quantity ?? 0;

  const isOutOfStock = product.track_stock && product.stock <= 0;

  return (
    <button
      key={product.id}
      type="button"
      onClick={() => addProduct(product)}
      disabled={loading || isOutOfStock}
     className={`group relative isolate flex h-full flex-col items-stretch justify-start overflow-hidden rounded-xl border bg-white p-0 text-left transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D261C] disabled:opacity-50 ${
        isOutOfStock ? "cursor-not-allowed hover:shadow-none" : ""
      } ${
        inCartQty > 0
          ? "border-[#0D261C] bg-[#FAF8F3]/40 ring-1 ring-[#0D261C]"
          : isOutOfStock
          ? "border-stone-200"
          : "border-stone-200 hover:border-[#C9972C]"
      }`}
    >
      {inCartQty > 0 && (
        <span
          className="absolute right-2 top-2 z-10 flex h-7 min-w-7 items-center justify-center rounded-full bg-[#0D261C] px-2 text-sm font-bold text-[#E5B94C] shadow"
          aria-label={`${inCartQty} di keranjang`}
        >
          {inCartQty}
        </span>
      )}

      {product.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.photo}
          alt={product.name}
          className={`aspect-square w-full object-cover transition duration-300 motion-reduce:transition-none ${
            isOutOfStock
              ? "grayscale opacity-60"
              : "group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
          }`}
        />
      ) : (
        <div
          className={`flex aspect-square w-full items-center justify-center bg-[#FAF8F3] text-sm text-stone-400 ${
            isOutOfStock ? "opacity-60" : ""
          }`}
        >
          Tidak ada foto
        </div>
      )}

      <div className="p-3">
        <p className="font-semibold text-[#0D261C]">{product.name}</p>
        <p className="mt-1 text-xs text-stone-500">{getCategory(product)}</p>
        <p className="mt-2 font-bold text-black">
          {formatRupiah(product.price)}
        </p>

        {product.track_stock && (
          <p
            className={`mt-1 text-xs font-medium ${
              product.stock <= 0
                ? "text-red-600"
                : product.stock <= 5
                ? "text-amber-600"
                : "text-emerald-700"
            }`}
          >
            {product.stock <= 0 ? "Stok habis" : `Stok: ${product.stock}`}
          </p>
        )}
      </div>
    </button>
  );
})}
            </div>
          )}
        </section>

        {/* Backdrop bottom sheet (hanya mobile).
            Durasi & easing sama dengan sheet supaya fade sinkron.
            Saat di-drag, opacity mengikuti posisi sheet. */}
        <div
          onClick={() => setCartOpen(false)}
          aria-hidden="true"
          style={
            dragging
              ? { opacity: Math.max(0, 1 - dragY / 300) }
              : undefined
          }
          className={`fixed inset-0 z-40 bg-slate-900/50 lg:hidden ${
            dragging
              ? "transition-none"
              : "transition-opacity duration-300 ease-out motion-reduce:transition-none"
          } ${cartOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />

        {/*
          Keranjang: SATU elemen saja (tidak diduplikasi), sehingga id="cash"
          tetap unik. Mobile = bottom sheet, desktop (lg+) = kolom kanan.

          Catatan animasi: `visibility` ikut di-transition. Menurut spesifikasi CSS,
          saat salah satu ujung transisi adalah "visible", elemen tetap terlihat
          selama transisi berjalan, jadi sheet baru benar-benar disembunyikan
          (dan tidak bisa difokus keyboard) SETELAH animasi turun selesai.
        */}
        <aside
          role="dialog"
          aria-label="Keranjang Belanja"
          style={
            dragging ? { transform: `translateY(${dragY}px)` } : undefined
          }
          className={`fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-white p-4 shadow-2xl will-change-transform sm:p-5 lg:visible lg:sticky lg:top-6 lg:z-auto lg:h-fit lg:max-h-none lg:translate-y-0 lg:self-start lg:overflow-visible lg:rounded-xl lg:shadow-sm lg:transition-none lg:will-change-auto ${
            dragging
              ? "transition-none"
              : "transition-[transform,visibility] motion-reduce:transition-none"
          } ${
            cartOpen
              ? "visible translate-y-0 duration-[350ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
              : "invisible translate-y-full duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
          }`}
        >
          {/* Handle: area seret untuk menutup sheet (hanya mobile) */}
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragCancel}
            className="-mt-2 mb-1 flex cursor-grab touch-none select-none items-center justify-center py-3 active:cursor-grabbing lg:hidden"
            aria-hidden="true"
          >
            <span className="h-1.5 w-12 rounded-full bg-slate-300" />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              Keranjang Belanja
            </h2>
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="rounded-md px-3 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 lg:hidden"
            >
              Tutup
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="mt-5 rounded-lg bg-slate-50 p-6 text-center text-slate-500">
              Belum ada produk dipilih.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="border-b border-slate-100 pb-4"
                >
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-800">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatRupiah(item.product.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      disabled={loading}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, -1)}
                        disabled={loading}
                        aria-label={`Kurangi ${item.product.name}`}
                        className="h-9 w-9 rounded-md bg-slate-100 font-bold text-gray-500 transition active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                      >
                        -
                      </button>

                      <span className="min-w-6 text-center font-semibold text-gray-500">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, 1)}
                          disabled={
    loading ||
    (item.product.track_stock &&
      item.quantity >= item.product.stock)
  }
                        aria-label={`Tambah ${item.product.name}`}
                        className="h-9 w-9 rounded-md bg-slate-100 font-bold text-gray-500 transition active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                      >
                        +
                      </button>
                    </div>

                    <p className="font-semibold text-slate-800">
                      {formatRupiah(item.product.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 space-y-3 border-t border-slate-200 pt-5">
            <div className="flex justify-between">
              <span className="text-slate-600">Total Belanja</span>
              <span className="text-xl font-bold text-slate-900">
                {formatRupiah(total)}
              </span>
            </div>

            <div>
              <label
                htmlFor="cash"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Uang Diterima (Rp)
              </label>

              <input
                id="cash"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={cash}
                onChange={(e) => setCash(e.target.value)}
                disabled={loading || cart.length === 0}
                placeholder="Masukkan uang pelanggan"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100 text-black"
              />
            </div>

            <div className="flex justify-between">
              <span className="text-slate-600">Kembalian</span>
              <span className="font-bold text-green-700">
                {formatRupiah(cart.length > 0 && change >= 0 ? change : 0)}
              </span>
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
                className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                {message}
              </p>
            )}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={
                loading ||
                cart.length === 0 ||
                !Number.isSafeInteger(cashAmount) ||
                cashAmount < total
              }
              className="w-full rounded-lg bg-[#0D261C] px-5 py-3 font-semibold text-white transition hover:bg-[#15382A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {loading ? "Memproses..." : "Bayar Sekarang"}
            </button>
          </div>

          {receipt && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
              <h3 className="font-bold text-green-800">Transaksi Berhasil!</h3>
              <p className="mt-2 text-sm text-green-700">
                Nomor transaksi: #{receipt.id}
              </p>
              <p className="mt-1 text-sm text-green-700">
                Total: {formatRupiah(receipt.total)}
              </p>
              <p className="mt-1 text-sm text-green-700">
                Uang diterima: {formatRupiah(receipt.cash)}
              </p>
              <p className="mt-1 font-bold text-green-800">
                Kembalian: {formatRupiah(receipt.change)}
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Sticky bottom bar (hanya mobile): meluncur turun & memudar saat keranjang dibuka */}
      <div
        aria-hidden={cartOpen}
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 pt-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none lg:hidden ${
          cartOpen
            ? "pointer-events-none translate-y-full opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              {totalItems} item di keranjang
            </p>
            <p className="text-lg font-bold text-slate-900">
              {formatRupiah(total)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            tabIndex={cartOpen ? -1 : 0}
            className="relative rounded-lg bg-[#15382A] px-6 py-3 font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-[#0D261C] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            Keranjang
            {/* Badge selalu dirender agar bisa scale-in / scale-out;
                "bump" singkat tiap jumlah item bertambah */}
            <span
              aria-hidden={totalItems === 0}
              className={`absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none ${
                totalItems === 0
                  ? "scale-0 opacity-0"
                  : badgeBump
                  ? "scale-125 opacity-100"
                  : "scale-100 opacity-100"
              }`}
            >
              {totalItems}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
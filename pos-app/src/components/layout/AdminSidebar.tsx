"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

function NavIcon({
  name,
  className = "h-4 w-4 shrink-0",
}: {
  name: "dashboard" | "categories" | "products" | "transactions" | "reports" | "stock";
  className?: string;
}) {
  switch (name) {
    case "dashboard":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "categories":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <circle cx="7.5" cy="7.5" r="1.25" fill="currentColor" stroke="none" />
        </svg>
      );
    case "products":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M16.5 9.4 7.55 4.24" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <polyline points="3.29 7 12 12 20.71 7" />
          <line x1="12" y1="22" x2="12" y2="12" />
        </svg>
      );
    case "transactions":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z" />
          <path d="M8 7h8" />
          <path d="M8 11h8" />
          <path d="M8 15h5" />
        </svg>
      );
    case "reports":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="M7 16v-5" />
          <path d="M12 16V7" />
          <path d="M17 16v-3" />
        </svg>
      );
          case "stock":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Rak penyimpanan */}
          <path d="M3 21h18" />
          <path d="M3 3v18" />
          <path d="M21 3v18" />
          <path d="M3 12h18" />
          {/* Kotak bagian atas */}
          <rect x="6" y="5.5" width="4.5" height="5" rx="0.75" />
          <rect x="13.5" y="7" width="4" height="3.5" rx="0.75" />
          {/* Kotak bagian bawah */}
          <rect x="6" y="14.5" width="5.5" height="5" rx="0.75" />
          <rect x="14.5" y="16" width="3" height="3.5" rx="0.75" />
        </svg>
      );
  }
}

const menuItems: {
  name: string;
  href: string;
  icon: "dashboard" | "categories" | "products" | "transactions" | "reports" | "stock";
}[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
  },
  {
    name: "Kategori",
    href: "/categories",
    icon: "categories",
  },
  {
    name: "Produk",
    href: "/products",
    icon: "products",
  },
  {
    name: "Manajemen Stok",
    href: "/stock",
    icon: "stock",
  },
  {
    name: "Transaksi",
    href: "/transactions",
    icon: "transactions",
  },
  {
    name: "Laporan",
    href: "/reports",
    icon: "reports",
  },
];

export default function AdminSidebar({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Gagal logout: " + error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (
    <>
      {/* Logo dan Identitas */}
      <div className="flex h-20 items-center gap-3 border-b border-[#1C3B2E] px-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#294E3E] bg-[#133225]">
          <Image
            src="/images/kasir.jpeg"
            alt="Logo KasirKu"
            width={1080}
            height={1080}
            className="h-full w-full object-contain"
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-white">
            Kasir<span className="text-[#E5B94C]">Ku</span>
          </h1>

          <p className="text-xs text-[#9FB3AA]">
            Admin Panel
          </p>
        </div>
      </div>

      {/* Menu Navigasi */}
      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#88A196]">
          Menu Utama
        </p>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 ${
                  active
                    ? "bg-[#EFE9D8] font-semibold text-[#0D261C]"
                    : "font-medium text-[#D8E2DD] hover:bg-[#153528] hover:text-white"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-1 shrink-0 rounded-full bg-[#C9972C]"
                  />
                )}

                <NavIcon
                  name={item.icon}
                  className={`h-[18px] w-[18px] ${
                    active ? "text-[#0D261C]" : "text-[#9AB2A7]"
                  }`}
                />

                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Administrator dan Logout */}
      <div className="mt-auto border-t border-[#1C3B2E] p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-[#234537] bg-[#133225] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E5B94C] font-bold text-[#0D261C]">
            A
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              Administrator
            </p>

            <p className="truncate text-xs text-[#9FB3AA]">
              Admin
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#FCA5A5] transition hover:bg-[#2B1719] hover:text-[#FECACA] disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px] shrink-0 text-[#F87171]"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>

          <span>{loggingOut ? "Sedang logout..." : "Logout"}</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header Mobile */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#1C3B2E] bg-[#0D261C] px-4 text-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#294E3E] bg-[#133225]">
            <Image
              src="/images/kasir.jpeg"
              alt="Logo KasirKu"
              width={64}
              height={64}
              className="h-full w-full object-contain"
            />
          </div>

          <span className="font-bold text-white">
            Kasir<span className="text-[#E5B94C]">Ku</span>
          </span>

          <span className="text-xs text-[#9FB3AA]">
            Admin
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-[#D8E2DD] transition hover:bg-[#153528] hover:text-white"
          aria-label="Buka menu navigasi"
        >
          {mobileOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </header>

      {/* Sidebar Desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#1C3B2E] bg-[#0D261C] lg:flex">
        {sidebarContent}
      </aside>

      {/* Sidebar Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="relative flex h-full w-72 flex-col border-r border-[#1C3B2E] bg-[#0D261C] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Konten Halaman */}
      <div className="lg:pl-64">
        {children}
      </div>
    </div>
  );
}
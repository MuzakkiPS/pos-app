"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

const menuItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: "▦",
  },
  {
    name: "Kategori",
    href: "/categories",
    icon: "▤",
  },
  {
    name: "Produk",
    href: "/products",
    icon: "□",
  },
  {
    name: "Transaksi",
    href: "/transactions",
    icon: "▣",
  },
  {
    name: "Laporan",
    href: "/reports",
    icon: "▥",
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

                <span
                  className={`w-5 text-center text-lg leading-none ${
                    active ? "text-[#0D261C]" : "text-[#9AB2A7]"
                  }`}
                >
                  {item.icon}
                </span>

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
          <span className="text-lg leading-none text-[#F87171]">↪</span>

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
          {mobileOpen ? "✕" : "☰"}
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
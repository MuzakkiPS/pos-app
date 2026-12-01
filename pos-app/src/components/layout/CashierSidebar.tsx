"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

type CashierSidebarProps = {
  children: React.ReactNode;
};

const menuItems = [
  {
    name: "Transaksi Baru",
    href: "/pos",
    icon: "🛒",
  },
  {
    name: "Riwayat Transaksi",
    href: "/transactions",
    icon: "📋",
  },
];

export default function CashierSidebar({
  children,
}: CashierSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const supabase = createClient();

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Gagal logout:", error.message);
      setIsLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/pos") {
      return pathname === "/pos";
    }

    if (href === "/transactions") {
      return (
        pathname === "/transactions" ||
        pathname.startsWith("/transactions/")
      );
    }

    return pathname === href;
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0D261C] text-white">
      {/* Logo / Header */}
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
            Cashier Panel
          </p>
        </div>
      </div>

      {/* Profile */}
      <div className="border-b border-[#1C3B2E] px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl border border-[#234537] bg-[#133225] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E5B94C] font-bold text-[#0D261C]">
            K
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              Kasir
            </p>
            <p className="truncate text-xs text-[#9FB3AA]">
              Cashier Account
            </p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1.5 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#88A196]">
          Menu Utama
        </p>

        {menuItems.map((item) => {
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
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

              <span className="w-5 text-center text-lg leading-none">
                {item.icon}
              </span>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-[#1C3B2E] p-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#FCA5A5] transition hover:bg-[#2B1719] hover:text-[#FECACA] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-lg leading-none text-[#F87171]">↪</span>
          <span>
            {isLoggingOut ? "Sedang keluar..." : "Logout"}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-[#1C3B2E] md:block">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[#1C3B2E] bg-[#0D261C] px-4 py-3 text-white md:hidden">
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

          <div>
            <h1 className="font-bold text-white">
              Kasir<span className="text-[#E5B94C]">Ku</span>
            </h1>
            <p className="text-xs text-[#9FB3AA]">Cashier Panel</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-[#D8E2DD] transition hover:bg-[#153528] hover:text-white"
          aria-label="Toggle menu"
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Sidebar */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setIsOpen(false)}
          />

          <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-[#1C3B2E] shadow-xl md:hidden">
            {sidebarContent}
          </aside>
        </>
      )}

      {/* Main Content */}
      <div className="min-h-screen md:ml-64">
        {children}
      </div>
    </div>
  );
}
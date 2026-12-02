"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

type CashierSidebarProps = {
  children: React.ReactNode;
};

function CashierNavIcon({
  name,
  className = "h-[18px] w-[18px] shrink-0",
}: {
  name: "pos" | "transactions";
  className?: string;
}) {
  switch (name) {
    case "pos":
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
          <circle cx="8" cy="21" r="1.5" />
          <circle cx="19" cy="21" r="1.5" />
          <path d="M2.5 3h2l2.68 12.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 1.94-1.52L23 6H6" />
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
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 12h6" />
          <path d="M9 16h4" />
        </svg>
      );
  }
}

const menuItems: {
  name: string;
  href: string;
  icon: "pos" | "transactions";
}[] = [
  {
    name: "Transaksi Baru",
    href: "/pos",
    icon: "pos",
  },
  {
    name: "Riwayat Transaksi",
    href: "/transactions",
    icon: "transactions",
  },
];

export default function CashierSidebar({
  children,
}: CashierSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const supabase = createClient();

  // Saat drawer mobile terbuka: tutup dengan Escape + kunci scroll halaman belakang.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };

    // Tutup otomatis jika layar membesar ke breakpoint desktop.
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setIsOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleBreakpoint);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleBreakpoint);
    };
  }, [isOpen]);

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
              className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 ${
                active
                  ? "bg-[#EFE9D8] font-semibold text-[#0D261C]"
                  : "font-medium text-[#D8E2DD] hover:bg-[#153528] hover:text-white active:bg-[#1A3D2D]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="h-4 w-1 shrink-0 rounded-full bg-[#C9972C]"
                />
              )}

              <CashierNavIcon
                name={item.icon}
                className={`h-[18px] w-[18px] transition-colors duration-200 motion-reduce:transition-none ${
                  active ? "text-[#0D261C]" : "text-[#9AB2A7]"
                }`}
              />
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
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#FCA5A5] transition-all duration-200 hover:bg-[#2B1719] hover:text-[#FECACA] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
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
          ref={toggleRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-lg p-2 text-[#D8E2DD] transition duration-200 hover:bg-[#153528] hover:text-white active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={isOpen}
          aria-controls="cashier-mobile-drawer"
        >
          {/* Garis tiga <-> silang (X) */}
          <span
            aria-hidden="true"
            className="flex h-4 w-5 flex-col justify-between"
          >
            <span
              className={`block h-0.5 w-full origin-center rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
                isOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-full rounded-full bg-current transition-all duration-200 ease-out motion-reduce:transition-none ${
                isOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
              }`}
            />
            <span
              className={`block h-0.5 w-full origin-center rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
                isOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile Backdrop (selalu ter-render agar fade-in/out mulus) */}
      <div
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ease-out motion-reduce:transition-none md:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Sidebar (satu elemen <aside>, hanya digeser) */}
      <aside
        id="cashier-mobile-drawer"
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-[#1C3B2E] transition-[transform,visibility,box-shadow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform motion-reduce:transition-none md:hidden ${
          isOpen
            ? "visible translate-x-0 shadow-xl"
            : "invisible -translate-x-full shadow-none"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <div className="min-h-screen md:ml-64">
        {children}
      </div>
    </div>
  );
}
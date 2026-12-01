
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        setError("Email atau password tidak valid.");
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("users")
          .select("role")
          .eq("id", data.user.id)
          .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setError("Profil pengguna tidak ditemukan.");
        return;
      }

      router.replace(
        profile.role === "admin" ? "/dashboard" : "/pos"
      );

      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (

<main className="flex min-h-screen items-center justify-center bg-[#F4F0E7] p-6">
  <form
    onSubmit={handleLogin}
    className="w-full max-w-md space-y-6 rounded-2xl border border-[#E5DED0] bg-white p-8 shadow-xl shadow-[#102D26]/10"
  >
    <div className="text-center">
      <img
        src="/images/kasir.jpeg"
        alt="Logo KasirKu"
        className="mx-auto h-36 w-36 object-contain rounded-3xl"
      />

      <h1 className="text-3xl font-bold text-[#102D26]">
        Kasir<span className="text-[#D6AF61]">Ku</span>
      </h1>

      <p className="mt-2 text-sm text-[#77766D]">
        Masuk untuk melanjutkan ke aplikasi.
      </p>
    </div>

    <div className="space-y-2">
      <label
        htmlFor="email"
        className="block text-sm font-semibold text-[#102D26]"
      >
        Email
      </label>

      <input
        id="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
        autoComplete="email"
        placeholder="Masukkan email"
        className="w-full rounded-lg border border-[#D8D2C5] bg-[#FAF9F5] p-3 text-[#102D26] outline-none transition focus:border-[#C9A354] focus:ring-2 focus:ring-[#D6AF61]/20"
      />
    </div>

    <div className="space-y-2">
      <label
        htmlFor="password"
        className="block text-sm font-semibold text-[#102D26]"
      >
        Password
      </label>

      <input
        id="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
        autoComplete="current-password"
        placeholder="Masukkan password"
        className="w-full rounded-lg border border-[#D8D2C5] bg-[#FAF9F5] p-3 text-[#102D26] outline-none transition focus:border-[#C9A354] focus:ring-2 focus:ring-[#D6AF61]/20"
      />
    </div>

    {error && (
      <p
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
      >
        {error}
      </p>
    )}

    <button
      type="submit"
      disabled={loading}
      className="w-full rounded-lg bg-[#102D26] p-3 font-semibold text-[#F4F0E7] transition hover:bg-[#1B4035] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? "Memproses..." : "Login"}
    </button>

    <p className="text-center text-xs text-[#99958A]">
      © 2026 KasirKu. All rights reserved.
    </p>
  </form>
</main>

  );
}

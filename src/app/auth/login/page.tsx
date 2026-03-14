"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

const demoUsers = [
  {
    email: "admin@pemda.demo",
    password: "password123",
    role: "Admin Bapenda",
    name: "Rina Prasetyo",
  },
  {
    email: "bendahara@pemda.demo",
    password: "password123",
    role: "Bendahara Daerah",
    name: "Dimas Nugroho",
  },
  {
    email: "warga@pemda.demo",
    password: "password123",
    role: "Masyarakat",
    name: "Akun Warga",
  },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedPassword = formData.password.trim();

    if (!normalizedEmail || !normalizedPassword) {
      alert("Mohon lengkapi email dan password.");
      return;
    }

    const user = demoUsers.find(
      (item) =>
        item.email.toLowerCase() === normalizedEmail &&
        item.password === normalizedPassword
    );

    if (!user) {
      alert(
        "Kredensial tidak valid. Gunakan akun demo: admin@pemda.demo / password123"
      );
      return;
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(
        "sikapda_user",
        JSON.stringify({ email: user.email, role: user.role, name: user.name })
      );
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-200">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center">
          <Image
            src="/logo.jpeg"
            alt="SIKAPDA Logo"
            width={64}
            height={64}
            className="rounded-xl"
          />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">Masuk ke SIKAPDA</h2>
        <p className="mt-2 text-slate-600">
          Sistem Informasi Keuangan, Aset, dan Pendapatan Daerah
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
            Email
          </label>
          <div className="relative">
            <Mail className="h-5 w-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg bg-slate-50"
              placeholder="nama@pemda.go.id"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-slate-700 mb-2"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="h-5 w-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={handleInputChange}
              className="block w-full pl-10 pr-10 py-3 border border-slate-300 rounded-lg bg-slate-50"
              placeholder="Masukkan password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-slate-400" />
              ) : (
                <Eye className="h-5 w-5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center text-sm text-slate-700">
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={handleInputChange}
              className="h-4 w-4 text-bi-600 border-slate-300 rounded"
            />
            <span className="ml-2">Ingat saya</span>
          </label>

          <Link href="/auth/forgot-password" className="text-sm text-bi-700 hover:text-bi-600">
            Lupa password?
          </Link>
        </div>

        <button
          type="submit"
          className="w-full bg-bi-600 hover:bg-bi-700 text-white py-3 px-4 rounded-lg font-semibold"
        >
          Masuk
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200 text-xs text-blue-800 space-y-1">
        <p className="font-semibold">Akun demo:</p>
        <p>admin@pemda.demo / password123 (Admin Bapenda)</p>
        <p>bendahara@pemda.demo / password123 (Bendahara Daerah)</p>
        <p>warga@pemda.demo / password123 (Masyarakat)</p>
      </div>

      <div className="mt-6 text-center text-sm text-slate-600">
        Belum punya akun?{" "}
        <Link href="/auth/register" className="text-bi-700 font-semibold hover:text-bi-600">
          Daftar di sini
        </Link>
      </div>
    </div>
  );
}



"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!email) {
      alert("Masukkan email terlebih dahulu.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 1200);
  };

  if (isSubmitted) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-slate-200">
        <div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center bg-bi-100 rounded-full">
          <CheckCircle className="w-8 h-8 text-bi-700" />
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-3">Permintaan Dikirim</h2>
        <p className="text-slate-600 mb-6">
          Instruksi reset password telah dikirim ke <strong>{email}</strong>.
        </p>

        <div className="space-y-3">
          <Link
            href="/auth/login"
            className="w-full bg-bi-600 hover:bg-bi-700 text-white font-medium py-3 px-4 rounded-lg block"
          >
            Kembali ke Login
          </Link>
          <button
            onClick={() => {
              setIsSubmitted(false);
              setEmail("");
            }}
            className="w-full text-bi-700 hover:text-bi-600 font-medium py-2"
          >
            Kirim Ulang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-200">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center">
          <Image
            src="/logo.jpeg"
            alt="SIKAPDA"
            width={64}
            height={64}
            className="rounded-xl"
          />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">Lupa Password?</h2>
        <p className="mt-2 text-slate-600">
          Masukkan email akun SIKAPDA untuk menerima tautan reset password.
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
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg"
              placeholder="contoh@pemda.go.id"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-bi-600 hover:bg-bi-700 disabled:bg-bi-300 text-white font-medium py-3 px-4 rounded-lg"
        >
          {isLoading ? "Mengirim..." : "Kirim Instruksi"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link
          href="/auth/login"
          className="inline-flex items-center text-sm text-bi-700 hover:text-bi-600 font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Kembali ke Login
        </Link>
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200 text-xs text-blue-700">
        Mode demo aktif. Untuk pengujian gunakan akun: <strong>admin@pemda.demo</strong>.
      </div>
    </div>
  );
}



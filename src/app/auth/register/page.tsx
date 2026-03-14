"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Mail, Lock, User, Building2, IdCard } from "lucide-react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    institution: "",
    identityNumber: "",
    role: "operator",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = event.target;
    const checked = (event.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.institution ||
      !formData.identityNumber ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      alert("Semua field wajib diisi.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Password dan konfirmasi password tidak sama.");
      return;
    }

    if (!formData.agreeToTerms) {
      alert("Anda harus menyetujui syarat penggunaan.");
      return;
    }

    if (typeof window !== "undefined") {
      const roleLabel: Record<string, string> = {
        admin: "Admin Bapenda",
        operator: "Operator Pemda",
        auditor: "Auditor Internal",
        warga: "Masyarakat",
      };

      localStorage.setItem(
        "sikapda_user",
        JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          role: roleLabel[formData.role] || "Operator Pemda",
        })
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
            alt="SIKAPDA"
            width={64}
            height={64}
            className="rounded-xl"
          />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">Registrasi SIKAPDA</h2>
        <p className="mt-2 text-slate-600">
          Daftarkan akun pengelola keuangan daerah atau akun pemantau publik.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            id="fullName"
            name="fullName"
            label="Nama Lengkap"
            value={formData.fullName}
            onChange={handleInputChange}
            placeholder="Nama Anda"
            icon={<User className="h-5 w-5 text-slate-400" />}
          />
          <InputField
            id="institution"
            name="institution"
            label="Instansi / Komunitas"
            value={formData.institution}
            onChange={handleInputChange}
            placeholder="BAPENDA / Warga"
            icon={<Building2 className="h-5 w-5 text-slate-400" />}
          />
        </div>

        <InputField
          id="email"
          name="email"
          label="Email"
          value={formData.email}
          onChange={handleInputChange}
          placeholder="email@pemda.go.id"
          type="email"
          icon={<Mail className="h-5 w-5 text-slate-400" />}
        />

        <InputField
          id="identityNumber"
          name="identityNumber"
          label="NIP / NIK"
          value={formData.identityNumber}
          onChange={handleInputChange}
          placeholder="Masukkan NIP/NIK"
          icon={<IdCard className="h-5 w-5 text-slate-400" />}
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="role">
            Peran Akun
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            className="w-full px-3 py-3 border border-slate-300 rounded-lg bg-slate-50"
          >
            <option value="admin">Admin Bapenda</option>
            <option value="operator">Operator Pemda</option>
            <option value="auditor">Auditor Internal</option>
            <option value="warga">Masyarakat</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PasswordField
            id="password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Minimal 8 karakter"
            show={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
          />

          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            label="Konfirmasi Password"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            placeholder="Ulangi password"
            show={showConfirmPassword}
            onToggle={() => setShowConfirmPassword((prev) => !prev)}
          />
        </div>

        <label className="flex items-start text-sm text-slate-700">
          <input
            id="agreeToTerms"
            name="agreeToTerms"
            type="checkbox"
            checked={formData.agreeToTerms}
            onChange={handleInputChange}
            className="h-4 w-4 mt-1 text-bi-600 border-slate-300 rounded"
          />
          <span className="ml-2">
            Saya menyetujui penggunaan data untuk tujuan transparansi dan audit
            keuangan daerah.
          </span>
        </label>

        <button
          type="submit"
          className="w-full bg-bi-600 hover:bg-bi-700 text-white py-3 px-4 rounded-lg font-semibold"
        >
          Daftarkan Akun
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600">
        Sudah punya akun?{" "}
        <Link href="/auth/login" className="text-bi-700 font-semibold hover:text-bi-600">
          Masuk sekarang
        </Link>
      </div>
    </div>
  );
}

function InputField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  icon,
  type = "text",
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: React.ReactNode;
  type?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {icon}
        </div>
        <input
          id={id}
          name={name}
          type={type}
          required
          value={value}
          onChange={onChange}
          className="w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg bg-slate-50"
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  show,
  onToggle,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Lock className="h-5 w-5 text-slate-400" />
        </div>
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={onChange}
          className="w-full pl-10 pr-10 py-3 border border-slate-300 rounded-lg bg-slate-50"
          placeholder={placeholder}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 pr-3 flex items-center"
          onClick={onToggle}
        >
          {show ? (
            <EyeOff className="h-5 w-5 text-slate-400" />
          ) : (
            <Eye className="h-5 w-5 text-slate-400" />
          )}
        </button>
      </div>
    </div>
  );
}



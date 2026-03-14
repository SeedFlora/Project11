"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Building2,
  Eye,
  EyeOff,
  Save,
  Shield,
  User,
} from "lucide-react";

type ProfileData = {
  name: string;
  email: string;
  phone: string;
  nipNik: string;
  opd: string;
  city: string;
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    email: "",
    phone: "",
    nipNik: "",
    opd: "",
    city: "",
  });

  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifications, setNotifications] = useState({
    anomalyAlert: true,
    cashflowDigest: true,
    projectDeviation: true,
    publicFeedback: true,
    procurementNotice: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedUser = localStorage.getItem("sikapda_user");
    if (!storedUser) {
      return;
    }

    const user = JSON.parse(storedUser);
    setProfileData({
      name: user.name || "",
      email: user.email || "",
      phone: "+62 812-0000-0000",
      nipNik: "197812302006041001",
      opd: "BAPENDA Kabupaten Demo",
      city: "Kabupaten Demo",
    });
  }, []);

  const tabs = [
    { id: "profile", name: "Profil", icon: User },
    { id: "institution", name: "Instansi", icon: Building2 },
    { id: "security", name: "Keamanan", icon: Shield },
    { id: "notifications", name: "Notifikasi", icon: Bell },
  ];

  const handleSave = (label: string) => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert(`${label} berhasil disimpan.`);
    }, 700);
  };

  const handlePasswordUpdate = () => {
    if (securityData.newPassword !== securityData.confirmPassword) {
      alert("Password baru dan konfirmasi harus sama.");
      return;
    }
    if (securityData.newPassword.length < 8) {
      alert("Password minimal 8 karakter.");
      return;
    }
    handleSave("Perubahan password");
    setSecurityData({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Pengaturan</h1>
          <p className="text-slate-600 mt-2">
            Kelola akun operator, keamanan, dan notifikasi sistem SIKAPDA.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-64">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab.id
                      ? "bg-bi-100 text-bi-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <tab.icon className="mr-3 h-5 w-5" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex-1 bg-white rounded-lg shadow border border-slate-200">
            {activeTab === "profile" && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-slate-900">
                    Profil Operator
                  </h2>
                  <button
                    onClick={() => handleSave("Profil")}
                    disabled={isSaving}
                    className="bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-md inline-flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    label="Nama"
                    value={profileData.name}
                    onChange={(value) => setProfileData({ ...profileData, name: value })}
                  />
                  <Field
                    label="Email"
                    value={profileData.email}
                    onChange={(value) => setProfileData({ ...profileData, email: value })}
                  />
                  <Field
                    label="No. Telepon"
                    value={profileData.phone}
                    onChange={(value) => setProfileData({ ...profileData, phone: value })}
                  />
                  <Field
                    label="NIP / NIK"
                    value={profileData.nipNik}
                    onChange={(value) => setProfileData({ ...profileData, nipNik: value })}
                  />
                </div>
              </div>
            )}

            {activeTab === "institution" && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-slate-900">
                    Data Instansi
                  </h2>
                  <button
                    onClick={() => handleSave("Data Instansi")}
                    className="bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-md inline-flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Simpan
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    label="OPD"
                    value={profileData.opd}
                    onChange={(value) => setProfileData({ ...profileData, opd: value })}
                  />
                  <Field
                    label="Kota/Kabupaten"
                    value={profileData.city}
                    onChange={(value) => setProfileData({ ...profileData, city: value })}
                  />
                </div>

                <div className="mt-4 p-4 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600">
                  Pastikan nama OPD dan wilayah sesuai struktur pemerintah daerah
                  agar publikasi data transparansi tidak salah kanal.
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-6">
                  Keamanan Akses
                </h2>

                <div className="max-w-md space-y-4">
                  <PasswordField
                    label="Password Saat Ini"
                    value={securityData.currentPassword}
                    onChange={(value) =>
                      setSecurityData({ ...securityData, currentPassword: value })
                    }
                    show={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                  />
                  <PasswordField
                    label="Password Baru"
                    value={securityData.newPassword}
                    onChange={(value) =>
                      setSecurityData({ ...securityData, newPassword: value })
                    }
                    show={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                  />
                  <PasswordField
                    label="Konfirmasi Password Baru"
                    value={securityData.confirmPassword}
                    onChange={(value) =>
                      setSecurityData({ ...securityData, confirmPassword: value })
                    }
                    show={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                  />

                  <button
                    onClick={handlePasswordUpdate}
                    className="bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-md"
                  >
                    Perbarui Password
                  </button>
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-slate-900">
                    Notifikasi Sistem
                  </h2>
                  <button
                    onClick={() => handleSave("Notifikasi")}
                    className="bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-md inline-flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Simpan
                  </button>
                </div>

                <div className="space-y-4">
                  {Object.entries(notifications).map(([key, value]) => {
                    const labels: Record<string, string> = {
                      anomalyAlert: "Alert anomali transaksi",
                      cashflowDigest: "Ringkasan harian cashflow",
                      projectDeviation: "Deviasi progres proyek",
                      publicFeedback: "Aspirasi publik baru",
                      procurementNotice: "Notifikasi pengadaan",
                    };

                    return (
                      <label
                        key={key}
                        className="flex items-center justify-between py-3 border-b border-slate-100"
                      >
                        <span className="text-slate-700">{labels[key]}</span>
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(event) =>
                            setNotifications({
                              ...notifications,
                              [key]: event.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-bi-600"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full px-3 py-2 border border-slate-300 rounded-md"
      />
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-md"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-0 pr-3 flex items-center"
        >
          {show ? (
            <EyeOff className="h-4 w-4 text-slate-400" />
          ) : (
            <Eye className="h-4 w-4 text-slate-400" />
          )}
        </button>
      </div>
    </div>
  );
}



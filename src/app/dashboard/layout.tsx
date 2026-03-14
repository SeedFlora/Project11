"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Landmark,
  Wallet,
  Building2,
  ShieldCheck,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  User,
  Bot,
  Eye,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
  {
    name: "Pendapatan Daerah",
    href: "/dashboard/cashier",
    icon: Landmark,
  },
  { name: "Belanja Daerah", href: "/dashboard/inventory", icon: Wallet },
  { name: "Proyek Publik", href: "/dashboard/forum", icon: Building2 },
  {
    name: "Asisten Kebijakan",
    href: "/dashboard/ai-assistant",
    icon: Bot,
  },
  {
    name: "Portal Transparansi",
    href: "/dashboard/subscription",
    icon: Eye,
  },
  {
    name: "Registri Aset",
    href: "/dashboard/blockchain-assets",
    icon: ShieldCheck,
  },
  { name: "Pengaturan", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<{
    email: string;
    role: string;
    name: string;
  } | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsHydrated(true);
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("sikapda_user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        window.location.href = "/auth/login";
      }
    }
  }, []);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("sikapda_user");
      window.location.href = "/";
    }
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-20 w-20 border-b-2 border-bi-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div
        className={`fixed inset-0 flex z-40 md:hidden ${
          sidebarOpen ? "block" : "hidden"
        }`}
      >
        <div
          className="fixed inset-0 bg-slate-900/50"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center px-4">
              <Image
                src="/logo.jpeg"
                alt="SIKAPDA"
                width={32}
                height={32}
                className="rounded-lg"
              />
              <div className="ml-2">
                <p className="text-base font-bold text-slate-900">SIKAPDA</p>
                <p className="text-xs text-slate-500">Pemda Dashboard</p>
              </div>
            </div>

            {user && (
              <div className="px-4 py-4 border-b border-slate-200 mt-2">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-bi-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-slate-900">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                    <p className="text-xs text-bi-700 font-medium">
                      {user.role}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <nav className="mt-5 px-2 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-2 py-2 text-base font-medium rounded-md transition-colors ${
                      isActive
                        ? "bg-bi-100 text-bi-900"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <item.icon
                      className={`mr-4 h-6 w-6 ${
                        isActive
                          ? "text-bi-700"
                          : "text-slate-400 group-hover:text-slate-500"
                      }`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-slate-200 p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-slate-700">Operator</p>
                <p className="text-xs text-slate-500">Pemda</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 border-r border-slate-200 bg-white">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <Image
                src="/logo.jpeg"
                alt="SIKAPDA"
                width={32}
                height={32}
                className="rounded-lg"
              />
              <div className="ml-2">
                <p className="text-xl font-bold text-slate-900">SIKAPDA</p>
                <p className="text-xs text-slate-500">
                  Transparansi Keuangan Daerah Cerdas
                </p>
              </div>
            </div>

            <nav className="mt-5 flex-1 px-2 bg-white space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? "bg-bi-100 text-bi-900"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <item.icon
                      className={`mr-3 h-6 w-6 ${
                        isActive
                          ? "text-bi-700"
                          : "text-slate-400 group-hover:text-slate-500"
                      }`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          {user && (
            <div className="flex-shrink-0 flex border-t border-slate-200 p-4">
              <div className="flex items-center w-full">
                <div className="w-8 h-8 bg-bi-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-slate-700">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 p-1 rounded-full hover:bg-slate-100 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="md:pl-72 flex flex-col flex-1">
        <div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-slate-50">
          <button
            className="h-12 w-12 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        <div className="bg-white shadow-sm border-b border-slate-200">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 flex items-center">
                <div className="max-w-lg w-full lg:max-w-sm">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md leading-5 bg-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-bi-600 focus:border-bi-600"
                      placeholder="Cari wajib pajak, proyek, belanja, atau aset..."
                      type="search"
                    />
                  </div>
                </div>
              </div>
              <div className="ml-4 flex items-center md:ml-6">
                <button className="bg-white p-1 rounded-full text-slate-400 hover:text-slate-600 focus:outline-none">
                  <Bell className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <main className="flex-1">
          <div className="py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}



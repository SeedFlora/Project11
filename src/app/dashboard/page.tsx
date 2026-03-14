"use client";

import Link from "next/link";
import {
  BarChart3,
  Database,
  Eye,
  Landmark,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  monthlyCashflow,
  revenueRecords,
  spendingRecords,
  taxpayerSegments,
} from "@/lib/regional-finance-data";
import {
  blockchainLedger,
  luxuryAssetRegistry,
  verifyLedgerBlocks,
} from "@/lib/asset-blockchain-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const revenueByType = Object.entries(
  revenueRecords.reduce<Record<string, number>>((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + item.amount;
    return acc;
  }, {})
).map(([name, value], index) => ({
  name,
  value,
  color: ["#0f4c81", "#2f6fa3", "#c89b3c", "#3d8c7a", "#475569"][index % 5],
}));

const activities = [
  ...revenueRecords.map((item) => ({
    id: item.id,
    date: item.date,
    label: item.type,
    actor: item.payer,
    amount: item.amount,
    direction: "IN" as const,
  })),
  ...spendingRecords.map((item) => ({
    id: item.id,
    date: item.date,
    label: item.program,
    actor: item.location,
    amount: item.amount,
    direction: "OUT" as const,
  })),
]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 6);

export default function DashboardPage() {
  const totalPendapatan = revenueRecords.reduce(
    (acc, record) => acc + record.amount,
    0
  );
  const totalBelanja = spendingRecords.reduce(
    (acc, record) => acc + record.amount,
    0
  );
  const saldo = totalPendapatan - totalBelanja;
  const wpAktif = taxpayerSegments.reduce(
    (acc, segment) => acc + segment.payerCount,
    0
  );
  const totalNilaiAsetBlockchain = luxuryAssetRegistry.reduce(
    (acc, asset) => acc + asset.estimatedValue,
    0
  );
  const potensiPajakAset = luxuryAssetRegistry.reduce(
    (acc, asset) => acc + asset.yearlyTaxEstimate,
    0
  );
  const blockchainHealth = verifyLedgerBlocks(blockchainLedger);
  const latestLedgerBlocks = [...blockchainLedger]
    .sort((left, right) => right.blockNumber - left.blockNumber)
    .slice(0, 4);

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard SIKAPDA</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ringkasan pendapatan daerah, belanja publik, proyek prioritas, dan
          registri aset bernilai tinggi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg border border-slate-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-bi-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-bi-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-slate-500">Total Pendapatan</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(totalPendapatan)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-bi-700">
              Cashflow masuk terverifikasi
            </p>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg border border-slate-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="h-6 w-6 text-rose-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-slate-500">Total Belanja</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(totalBelanja)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-rose-700">Cashflow keluar publik</p>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg border border-slate-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Wallet className="h-6 w-6 text-blue-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-slate-500">Saldo Tersaji</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(saldo)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-blue-700">Selisih IN/OUT saat ini</p>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg border border-slate-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gold-100 rounded-lg flex items-center justify-center">
                <Landmark className="h-6 w-6 text-gold-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-slate-500">Pembayar Aktif</p>
                <p className="text-lg font-semibold text-slate-900">
                  {wpAktif.toLocaleString("id-ID")}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-gold-700">Warga dan pelaku usaha</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-slate-900">
              Tren Pendapatan vs Belanja
            </h3>
            <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
              Semester berjalan
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyCashflow}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
                tickFormatter={(value) =>
                  `Rp${(Number(value) / 1000000000).toFixed(0)}M`
                }
              />
              <Tooltip
                formatter={(value: number, name) => [
                  formatCurrency(Number(value)),
                  name === "pendapatan" ? "Pendapatan" : "Belanja",
                ]}
              />
              <Line
                type="monotone"
                dataKey="pendapatan"
                stroke="#0f4c81"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="belanja"
                stroke="#dc2626"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-slate-900">
              Komposisi Pendapatan
            </h3>
            <button className="text-bi-700 hover:text-bi-600 text-sm font-medium flex items-center">
              <Eye className="h-4 w-4 mr-1" />
              Detail
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={revenueByType}
                cx="50%"
                cy="50%"
                outerRadius={90}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(Number(percent) * 100).toFixed(0)}%`
                }
              >
                {revenueByType.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white shadow rounded-lg border border-slate-200 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 inline-flex items-center">
                <Database className="h-5 w-5 mr-2 text-bi-700" />
                Registri Blockchain Aset Mewah
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                BPKB, sertifikat rumah, apartemen premium, dan kapal pesiar
                dicatat dalam ledger untuk audit pajak dan mutasi.
              </p>
            </div>
            <Link
              href="/dashboard/blockchain-assets"
              className="inline-flex items-center rounded-lg bg-bi-600 px-3 py-2 text-sm font-medium text-white hover:bg-bi-700"
            >
              Buka Modul
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-bi-100 bg-bi-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-bi-700">
                Aset On-chain
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {luxuryAssetRegistry.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Nilai {formatCurrency(totalNilaiAsetBlockchain)}
              </p>
            </div>
            <div className="rounded-xl border border-gold-200 bg-gold-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gold-700">
                Potensi Pajak
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {formatCurrency(potensiPajakAset)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Estimasi tahunan aset bernilai tinggi
              </p>
            </div>
            <div
              className={`rounded-xl p-4 ${
                blockchainHealth.valid
                  ? "border border-bi-100 bg-bi-50"
                  : "border border-rose-200 bg-rose-50"
              }`}
            >
              <p
                className={`text-xs font-medium uppercase tracking-wide ${
                  blockchainHealth.valid ? "text-bi-700" : "text-rose-700"
                }`}
              >
                Kesehatan Chain
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {blockchainHealth.valid ? "Valid" : "Perlu Audit"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {blockchainLedger.length} blok ledger terhubung
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {luxuryAssetRegistry.slice(0, 3).map((asset) => (
              <div
                key={asset.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
              >
                <div>
                  <p className="font-medium text-slate-900">{asset.assetName}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {asset.id} | {asset.documentType} | {asset.registryOffice}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    {formatCurrency(asset.estimatedValue)}
                  </p>
                  <p className="mt-1 text-xs text-bi-700">
                    Block #{asset.currentBlock}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 inline-flex items-center">
            <ShieldCheck className="h-5 w-5 mr-2 text-bi-700" />
            Blok Ledger Terbaru
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Snapshot aksi registrasi, revalidasi, dan mutasi aset bernilai
            tinggi.
          </p>

          <div className="mt-6 space-y-4">
            {latestLedgerBlocks.map((block) => (
              <div
                key={block.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{block.action}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {block.id} | {block.assetId} | {block.timestamp}
                    </p>
                  </div>
                  <span className="rounded-full bg-bi-100 px-2.5 py-1 text-xs font-medium text-bi-700">
                    #{block.blockNumber}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{block.blockNote}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Prev {block.previousHash.slice(0, 10)} {"->"} Hash {block.hash.slice(0, 10)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white shadow rounded-lg border border-slate-200">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-slate-900">
                Aktivitas Cashflow Terbaru
              </h3>
              <button className="text-bi-700 hover:text-bi-600 text-sm font-medium">
                Lihat Semua
              </button>
            </div>
            <ul className="divide-y divide-slate-200">
              {activities.map((activity) => (
                <li key={activity.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{activity.label}</p>
                    <p className="text-xs text-slate-500">
                      {activity.id} | {activity.actor} | {activity.date}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      activity.direction === "IN"
                        ? "text-bi-700"
                        : "text-rose-700"
                    }`}
                  >
                    {activity.direction === "IN" ? "+" : "-"}
                    {formatCurrency(activity.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 inline-flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-bi-700" />
            Kontribusi Wajib Pajak
          </h3>
          <div className="space-y-4">
            {taxpayerSegments.map((segment) => (
              <div key={segment.segment}>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">{segment.segment}</span>
                  <span className="font-medium text-slate-900">
                    {segment.contribution}%
                  </span>
                </div>
                <div className="mt-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-bi-600"
                    style={{ width: `${segment.contribution}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {segment.payerCount.toLocaleString("id-ID")} pembayar | {" "}
                  {formatCurrency(segment.paidAmount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow border border-slate-200 mt-8">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Perbandingan Bulanan Pendapatan dan Belanja
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={monthlyCashflow}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis
              tickFormatter={(value) =>
                `Rp${(Number(value) / 1000000000).toFixed(0)}M`
              }
            />
            <Tooltip
              formatter={(value: number, name) => [
                formatCurrency(Number(value)),
                name === "pendapatan" ? "Pendapatan" : "Belanja",
              ]}
            />
            <Bar dataKey="pendapatan" fill="#0f4c81" radius={[4, 4, 0, 0]} />
            <Bar dataKey="belanja" fill="#dc2626" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}


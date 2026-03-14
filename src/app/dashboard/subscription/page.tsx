"use client";

import { useState } from "react";
import { CheckCircle2, Eye, FileText, Globe, RefreshCw, Shield } from "lucide-react";
import {
  publicCashflowFeed,
  spendingRecords,
  taxpayerSegments,
} from "@/lib/regional-finance-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

type Dataset = {
  id: string;
  name: string;
  description: string;
  lastUpdate: string;
  isPublished: boolean;
};

const initialDatasets: Dataset[] = [
  {
    id: "DS-001",
    name: "Arus Kas Harian (IN/OUT)",
    description: "Publikasi transaksi masuk-keluar dengan kategori belanja/pajak.",
    lastUpdate: "2026-03-08 09:30",
    isPublished: true,
  },
  {
    id: "DS-002",
    name: "Realisasi Belanja Program",
    description: "Rencana vs realisasi belanja per program dan lokasi.",
    lastUpdate: "2026-03-08 08:55",
    isPublished: true,
  },
  {
    id: "DS-003",
    name: "Kontribusi Segmen Wajib Pajak",
    description: "Kontribusi pajak per segmen pembayar secara agregat.",
    lastUpdate: "2026-03-07 17:20",
    isPublished: true,
  },
  {
    id: "DS-004",
    name: "Audit Trail Koreksi Data",
    description: "Riwayat koreksi transaksi untuk kebutuhan audit internal.",
    lastUpdate: "2026-03-07 16:10",
    isPublished: false,
  },
];

export default function SubscriptionPage() {
  const [datasets, setDatasets] = useState(initialDatasets);
  const [publishMode, setPublishMode] = useState("real-time");

  const totalIn = publicCashflowFeed
    .filter((item) => item.direction === "IN")
    .reduce((acc, item) => acc + item.amount, 0);
  const totalOut = publicCashflowFeed
    .filter((item) => item.direction === "OUT")
    .reduce((acc, item) => acc + item.amount, 0);

  const togglePublish = (id: string) => {
    setDatasets((prev) =>
      prev.map((dataset) =>
        dataset.id === id
          ? { ...dataset, isPublished: !dataset.isPublished }
          : dataset
      )
    );
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Portal Transparansi Publik
        </h1>
        <p className="text-slate-600 mt-2 max-w-3xl">
          Kelola dataset yang dipublikasikan ke masyarakat agar aliran pendapatan
          dan belanja daerah dapat dipantau secara terbuka dan akuntabel.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Cash In</p>
          <p className="text-xl font-bold text-bi-700 mt-1">
            {formatCurrency(totalIn)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Cash Out</p>
          <p className="text-xl font-bold text-rose-700 mt-1">
            {formatCurrency(totalOut)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Dataset Publik</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {datasets.filter((dataset) => dataset.isPublished).length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Serapan Program</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {Math.round(
              (spendingRecords.reduce((acc, record) => acc + record.progress, 0) /
                spendingRecords.length)
            )}
            %
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow mb-8">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center">
            <Globe className="h-5 w-5 mr-2 text-bi-700" />
            Pengaturan Publikasi Transparansi
          </h2>

          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-600">Mode publikasi:</label>
            <select
              value={publishMode}
              onChange={(event) => setPublishMode(event.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-md text-sm"
            >
              <option value="real-time">Real-time (15 menit)</option>
              <option value="daily">Harian (23:59)</option>
              <option value="weekly">Mingguan (Senin)</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {datasets.map((dataset) => (
            <div key={dataset.id} className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">{dataset.id}</p>
                <p className="text-base font-semibold text-slate-900 mt-1">{dataset.name}</p>
                <p className="text-sm text-slate-600 mt-1">{dataset.description}</p>
                <p className="text-xs text-slate-500 mt-2">Update terakhir: {dataset.lastUpdate}</p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    dataset.isPublished
                      ? "bg-bi-100 text-bi-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {dataset.isPublished ? "Dipublikasikan" : "Internal"}
                </span>
                <button
                  onClick={() => togglePublish(dataset.id)}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    dataset.isPublished
                      ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      : "bg-bi-600 hover:bg-bi-700 text-white"
                  }`}
                >
                  {dataset.isPublished ? "Jadikan Internal" : "Publikasikan"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow p-5">
          <h3 className="text-lg font-semibold text-slate-900 inline-flex items-center">
            <FileText className="h-5 w-5 mr-2 text-bi-700" />
            Ringkasan Kontribusi Wajib Pajak
          </h3>
          <div className="mt-4 space-y-3">
            {taxpayerSegments.map((segment) => (
              <div key={segment.segment} className="p-3 border border-slate-200 rounded-lg">
                <p className="text-sm font-medium text-slate-900">{segment.segment}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {segment.payerCount.toLocaleString("id-ID")} pembayar • {segment.contribution}% kontribusi
                </p>
                <p className="text-sm font-semibold text-bi-700 mt-1">
                  {formatCurrency(segment.paidAmount)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow p-5">
          <h3 className="text-lg font-semibold text-slate-900 inline-flex items-center">
            <Shield className="h-5 w-5 mr-2 text-bi-700" />
            Kontrol Akuntabilitas
          </h3>
          <div className="mt-4 space-y-4 text-sm">
            <div className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-bi-600 mr-3 mt-0.5" />
              <p className="text-slate-700">
                Feed cashflow publik aktif dengan standar data minimal: tanggal,
                jenis transaksi, nilai, lokasi, status verifikasi.
              </p>
            </div>
            <div className="flex items-start">
              <RefreshCw className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
              <p className="text-slate-700">
                Sinkronisasi data otomatis mengikuti mode publikasi yang
                dipilih.
              </p>
            </div>
            <div className="flex items-start">
              <Eye className="h-5 w-5 text-violet-600 mr-3 mt-0.5" />
              <p className="text-slate-700">
                Jejak audit internal tetap tersimpan walau data agregat
                dipublikasikan untuk masyarakat.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



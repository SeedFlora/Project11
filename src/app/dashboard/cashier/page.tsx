"use client";

import { useMemo, useState } from "react";
import { Landmark, Plus, Search } from "lucide-react";
import { RevenueRecord, revenueRecords } from "@/lib/regional-finance-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function CashierPage() {
  const [records, setRecords] = useState<RevenueRecord[]>(revenueRecords);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: "",
    type: "Pajak Daerah",
    payer: "",
    region: "",
    amount: "",
    channel: "VA Bank Daerah",
    status: "Terverifikasi" as RevenueRecord["status"],
  });

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const keyword = searchTerm.toLowerCase();
      return (
        record.id.toLowerCase().includes(keyword) ||
        record.type.toLowerCase().includes(keyword) ||
        record.payer.toLowerCase().includes(keyword) ||
        record.region.toLowerCase().includes(keyword)
      );
    });
  }, [records, searchTerm]);

  const totalVerified = records
    .filter((record) => record.status === "Terverifikasi")
    .reduce((acc, record) => acc + record.amount, 0);

  const totalPending = records
    .filter((record) => record.status === "Menunggu Verifikasi")
    .reduce((acc, record) => acc + record.amount, 0);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.date || !form.payer || !form.region || !form.amount) {
      alert("Lengkapi data pendapatan terlebih dahulu.");
      return;
    }

    const nextId = `REV-${String(records.length + 1).padStart(3, "0")}`;

    const newRecord: RevenueRecord = {
      id: nextId,
      date: form.date,
      type: form.type,
      payer: form.payer,
      region: form.region,
      amount: Number(form.amount),
      channel: form.channel,
      status: form.status,
    };

    setRecords((prev) => [newRecord, ...prev]);
    setShowForm(false);
    setForm({
      date: "",
      type: "Pajak Daerah",
      payer: "",
      region: "",
      amount: "",
      channel: "VA Bank Daerah",
      status: "Terverifikasi",
    });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Pemungutan Pendapatan Daerah
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Catat pajak dan retribusi daerah secara digital untuk transparansi
            cashflow masuk.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-lg font-medium"
        >
          <Plus className="h-4 w-4 mr-2" />
          Input Pendapatan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Total Tercatat</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(records.reduce((acc, record) => acc + record.amount, 0))}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Terverifikasi</p>
          <p className="text-xl font-bold text-bi-700 mt-1">
            {formatCurrency(totalVerified)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Menunggu Verifikasi</p>
          <p className="text-xl font-bold text-gold-700 mt-1">
            {formatCurrency(totalPending)}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center">
            <Landmark className="h-5 w-5 mr-2 text-bi-700" />
            Daftar Pendapatan
          </h2>
          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Cari ID, jenis pajak, atau wilayah..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-bi-600 focus:border-bi-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-left">Jenis Pendapatan</th>
                <th className="px-4 py-3 text-left">Pembayar</th>
                <th className="px-4 py-3 text-left">Wilayah</th>
                <th className="px-4 py-3 text-left">Kanal</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{record.id}</td>
                  <td className="px-4 py-3 text-slate-700">{record.date}</td>
                  <td className="px-4 py-3 text-slate-700">{record.type}</td>
                  <td className="px-4 py-3 text-slate-700">{record.payer}</td>
                  <td className="px-4 py-3 text-slate-700">{record.region}</td>
                  <td className="px-4 py-3 text-slate-700">{record.channel}</td>
                  <td className="px-4 py-3 text-right font-semibold text-bi-700">
                    {formatCurrency(record.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        record.status === "Terverifikasi"
                          ? "bg-bi-100 text-bi-700"
                          : "bg-gold-100 text-gold-700"
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Input Pendapatan Baru
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(event) => setForm({ ...form, date: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-700 mb-1">Jenis Pendapatan</label>
                  <input
                    type="text"
                    value={form.type}
                    onChange={(event) => setForm({ ...form, type: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="Contoh: Pajak Reklame"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-700 mb-1">Pembayar</label>
                  <input
                    type="text"
                    value={form.payer}
                    onChange={(event) => setForm({ ...form, payer: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="Contoh: Wajib Pajak Individu"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-700 mb-1">Wilayah</label>
                  <input
                    type="text"
                    value={form.region}
                    onChange={(event) => setForm({ ...form, region: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="Contoh: Kecamatan Barat"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-700 mb-1">Nominal</label>
                  <input
                    type="number"
                    min={0}
                    value={form.amount}
                    onChange={(event) => setForm({ ...form, amount: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="100000000"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-700 mb-1">Kanal Pembayaran</label>
                  <select
                    value={form.channel}
                    onChange={(event) => setForm({ ...form, channel: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  >
                    <option>VA Bank Daerah</option>
                    <option>QRIS Pemda</option>
                    <option>Portal Wajib Pajak</option>
                    <option>Loket Digital</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-700 mb-1">Status Verifikasi</label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value as RevenueRecord["status"],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                >
                  <option value="Terverifikasi">Terverifikasi</option>
                  <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-300 rounded-md text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-bi-600 hover:bg-bi-700 text-white rounded-md"
                >
                  Simpan Pendapatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



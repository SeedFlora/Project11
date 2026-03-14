"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Wallet } from "lucide-react";
import { SpendingRecord, spendingRecords } from "@/lib/regional-finance-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function InventoryPage() {
  const [records, setRecords] = useState<SpendingRecord[]>(spendingRecords);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: "",
    program: "",
    category: "Infrastruktur Jalan",
    location: "",
    amount: "",
    progress: "0",
    status: "Perencanaan" as SpendingRecord["status"],
  });

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const keyword = searchTerm.toLowerCase();
      const matchesKeyword =
        record.id.toLowerCase().includes(keyword) ||
        record.program.toLowerCase().includes(keyword) ||
        record.category.toLowerCase().includes(keyword) ||
        record.location.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "Semua" || record.status === statusFilter;

      return matchesKeyword && matchesStatus;
    });
  }, [records, searchTerm, statusFilter]);

  const totalBudget = records.reduce((acc, record) => acc + record.amount, 0);
  const avgProgress = Math.round(
    records.reduce((acc, record) => acc + record.progress, 0) / records.length
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.date || !form.program || !form.location || !form.amount) {
      alert("Lengkapi data belanja terlebih dahulu.");
      return;
    }

    const nextId = `BLJ-${String(records.length + 1).padStart(3, "0")}`;
    const newRecord: SpendingRecord = {
      id: nextId,
      date: form.date,
      program: form.program,
      category: form.category,
      location: form.location,
      amount: Number(form.amount),
      progress: Number(form.progress),
      status: form.status,
    };

    setRecords((prev) => [newRecord, ...prev]);
    setShowForm(false);
    setForm({
      date: "",
      program: "",
      category: "Infrastruktur Jalan",
      location: "",
      amount: "",
      progress: "0",
      status: "Perencanaan",
    });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Belanja Daerah</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitoring penggunaan pendapatan daerah untuk program publik secara
            terbuka.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-lg font-medium"
        >
          <Plus className="h-4 w-4 mr-2" />
          Input Belanja
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Total Belanja</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(totalBudget)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Program Berjalan</p>
          <p className="text-xl font-bold text-bi-700 mt-1">
            {records.filter((record) => record.status === "Berjalan").length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Rata-rata Progres</p>
          <p className="text-xl font-bold text-blue-700 mt-1">{avgProgress}%</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center">
            <Wallet className="h-5 w-5 mr-2 text-bi-700" />
            Daftar Realisasi Belanja
          </h2>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari program, kategori, lokasi..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-bi-600 focus:border-bi-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-md text-sm"
            >
              <option>Semua</option>
              <option>Perencanaan</option>
              <option>Berjalan</option>
              <option>Selesai</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-left">Program</th>
                <th className="px-4 py-3 text-left">Kategori</th>
                <th className="px-4 py-3 text-left">Lokasi</th>
                <th className="px-4 py-3 text-right">Anggaran</th>
                <th className="px-4 py-3 text-left">Progres</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{record.id}</td>
                  <td className="px-4 py-3 text-slate-700">{record.date}</td>
                  <td className="px-4 py-3 text-slate-700">{record.program}</td>
                  <td className="px-4 py-3 text-slate-700">{record.category}</td>
                  <td className="px-4 py-3 text-slate-700">{record.location}</td>
                  <td className="px-4 py-3 text-right font-semibold text-rose-700">
                    {formatCurrency(record.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="w-36">
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-bi-600"
                          style={{ width: `${record.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{record.progress}%</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        record.status === "Selesai"
                          ? "bg-bi-100 text-bi-700"
                          : record.status === "Berjalan"
                          ? "bg-blue-100 text-blue-700"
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
              Input Belanja Program Publik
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
                  <label className="block text-sm text-slate-700 mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(event) => setForm({ ...form, category: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  >
                    <option>Infrastruktur Jalan</option>
                    <option>Infrastruktur Air</option>
                    <option>Kesehatan</option>
                    <option>Pendidikan</option>
                    <option>Layanan Publik</option>
                    <option>Ekonomi Daerah</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-700 mb-1">Nama Program</label>
                  <input
                    type="text"
                    value={form.program}
                    onChange={(event) => setForm({ ...form, program: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="Contoh: Pembangunan Jalan Desa A"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-700 mb-1">Lokasi</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) => setForm({ ...form, location: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="Kecamatan / Kelurahan"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-700 mb-1">Nominal Anggaran</label>
                  <input
                    type="number"
                    min={0}
                    value={form.amount}
                    onChange={(event) => setForm({ ...form, amount: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    placeholder="1500000000"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-700 mb-1">Progres (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.progress}
                    onChange={(event) => setForm({ ...form, progress: event.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as SpendingRecord["status"],
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  >
                    <option value="Perencanaan">Perencanaan</option>
                    <option value="Berjalan">Berjalan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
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
                  Simpan Belanja
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



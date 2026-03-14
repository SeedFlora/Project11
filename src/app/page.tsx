import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  Database,
  Eye,
  Landmark,
  MapPin,
  Receipt,
  Shield,
  TrendingUp,
} from "lucide-react";
import {
  infrastructureProjects,
  publicCashflowFeed,
  revenueRecords,
  spendingRecords,
} from "@/lib/regional-finance-data";
import {
  blockchainLedger,
  luxuryAssetRegistry,
} from "@/lib/asset-blockchain-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function Home() {
  const totalPendapatan = revenueRecords.reduce(
    (acc, record) => acc + record.amount,
    0
  );
  const totalBelanja = spendingRecords.reduce(
    (acc, record) => acc + record.amount,
    0
  );
  const proyekAktif = infrastructureProjects.filter(
    (project) => project.status !== "Selesai"
  ).length;
  const totalAsetOnChain = luxuryAssetRegistry.length;
  const totalNilaiAset = luxuryAssetRegistry.reduce(
    (acc, asset) => acc + asset.estimatedValue,
    0
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Image
                src="/logo.jpeg"
                alt="SIKAPDA Logo"
                width={34}
                height={34}
                className="rounded-lg"
              />
              <div className="ml-3">
                <p className="text-lg font-bold text-slate-900">SIKAPDA</p>
                <p className="text-xs text-slate-500">
                  Transparansi Keuangan Daerah Cerdas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/transparansi"
                className="text-slate-600 hover:text-bi-700 text-sm font-medium"
              >
                Portal Transparansi
              </Link>
              <Link
                href="/auth/login"
                className="bg-bi-600 hover:bg-bi-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
              >
                Masuk Sistem
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-bi-50 via-white to-slate-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <p className="inline-flex items-center px-3 py-1 rounded-full bg-bi-100 text-bi-800 text-sm font-semibold mb-6">
              Elektronifikasi Keuangan Daerah
            </p>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight">
              Sistem Pemungutan Pendapatan Daerah yang Cerdas, Transparan, dan
              Siap Audit
            </h1>
            <p className="mt-6 text-lg text-slate-600">
              SIKAPDA membantu pemerintah daerah memantau pajak masuk, belanja
              publik, progres proyek, dan registri aset bernilai tinggi seperti
              BPKB serta sertifikat rumah dalam satu platform.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center bg-bi-600 hover:bg-bi-700 text-white px-8 py-4 rounded-lg text-lg font-semibold"
              >
                Buka Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="/transparansi"
                className="inline-flex items-center justify-center border border-bi-600 text-bi-700 hover:bg-bi-50 px-8 py-4 rounded-lg text-lg font-semibold"
              >
                Lihat Transparansi Publik
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mt-14">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm text-slate-500">Pendapatan Tercatat</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(totalPendapatan)}
              </p>
              <p className="text-sm text-bi-700 mt-2">Cashflow masuk</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm text-slate-500">Belanja Tercatat</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(totalBelanja)}
              </p>
              <p className="text-sm text-rose-700 mt-2">Cashflow keluar</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm text-slate-500">Proyek Publik Aktif</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {proyekAktif} Proyek
              </p>
              <p className="text-sm text-blue-700 mt-2">Dipantau real-time</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm text-slate-500">Aset Bernilai Tinggi</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {totalAsetOnChain} Aset
              </p>
              <p className="text-sm text-gold-700 mt-2">
                {blockchainLedger.length} blok | nilai {formatCurrency(totalNilaiAset)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white" id="fitur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Fitur Utama SIKAPDA
            </h2>
            <p className="mt-4 text-slate-600">
              Dirancang untuk pengelolaan keuangan pemerintah daerah yang
              akuntabel dari pemungutan pajak hingga realisasi belanja dan
              verifikasi aset mewah.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <Landmark className="h-8 w-8 text-bi-700" />
              <h3 className="mt-4 font-semibold text-slate-900">
                Pendapatan Daerah Digital
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Pencatatan pendapatan pajak dan retribusi digital per wilayah,
                sektor, dan kanal pembayaran.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <BarChart3 className="h-8 w-8 text-bi-700" />
              <h3 className="mt-4 font-semibold text-slate-900">
                Dashboard APBD Real-time
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Ringkasan tren pendapatan dan belanja untuk pengambilan
                keputusan cepat oleh pemda.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <Receipt className="h-8 w-8 text-bi-700" />
              <h3 className="mt-4 font-semibold text-slate-900">
                Jejak Belanja Publik
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Setiap belanja program dicatat dengan progress pekerjaan dan
                lokasi manfaat.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <Eye className="h-8 w-8 text-bi-700" />
              <h3 className="mt-4 font-semibold text-slate-900">
                Portal Transparansi Warga
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Masyarakat dapat melihat arus kas masuk dan keluar tanpa login
                untuk pengawasan publik.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <Database className="h-8 w-8 text-bi-700" />
              <h3 className="mt-4 font-semibold text-slate-900">
                Registri Aset Blockchain
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                BPKB, sertifikat rumah, apartemen premium, dan kapal pesiar
                dicatat untuk audit pajak serta mutasi aset bernilai tinggi.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:col-span-1">
              <h3 className="text-xl font-semibold text-slate-900">
                Arus Kas Masuk/Keluar Terkini
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Snapshot transaksi publik terbaru yang ditayangkan terbuka.
              </p>
              <div className="mt-5 space-y-3">
                {publicCashflowFeed.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between p-3 rounded-lg border border-slate-200"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{item.detail}</p>
                      <p className="text-xs text-slate-500">
                        {item.date} | {item.category}
                      </p>
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        item.direction === "IN" ? "text-bi-700" : "text-rose-700"
                      }`}
                    >
                      {item.direction === "IN" ? "+" : "-"}
                      {formatCurrency(item.amount)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:col-span-1">
              <h3 className="text-xl font-semibold text-slate-900">
                Transparansi Proyek Infrastruktur
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Contoh penggunaan pajak masyarakat untuk pembangunan nyata.
              </p>
              <div className="mt-5 space-y-4">
                {infrastructureProjects.slice(0, 3).map((project) => (
                  <div key={project.id} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{project.name}</p>
                        <p className="text-xs text-slate-500 inline-flex items-center mt-1">
                          <MapPin className="h-3.5 w-3.5 mr-1" />
                          {project.location}
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-bi-600"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-600">
                      <span>Anggaran: {formatCurrency(project.budget)}</span>
                      <span>Realisasi: {formatCurrency(project.realization)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:col-span-1">
              <h3 className="text-xl font-semibold text-slate-900">
                Registri Aset Bernilai Tinggi
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Jejak ledger untuk dokumen kepemilikan aset mewah lintas instansi.
              </p>
              <div className="mt-5 space-y-4">
                {luxuryAssetRegistry.slice(0, 3).map((asset) => (
                  <div key={asset.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{asset.assetName}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {asset.documentType} | {asset.registryOffice}
                        </p>
                      </div>
                      <span className="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-medium text-gold-700">
                        #{asset.currentBlock}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-600">
                      Pemilik: {asset.ownerName} | Pajak estimasi {formatCurrency(asset.yearlyTaxEstimate)}
                    </p>
                  </div>
                ))}
              </div>
              <Link
                href="/dashboard/blockchain-assets"
                className="mt-5 inline-flex items-center text-sm font-semibold text-bi-700 hover:text-bi-800"
              >
                Lihat registri aset lengkap
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Shield className="h-10 w-10 text-bi-700 mx-auto" />
          <h2 className="mt-4 text-3xl font-bold text-slate-900">
            Akuntabilitas Keuangan Daerah untuk Semua
          </h2>
          <p className="mt-4 text-slate-600">
            SIKAPDA menutup celah informasi antara pemerintah dan masyarakat
            dengan data keuangan yang konsisten, terukur, mudah diaudit, dan
            diperluas ke registri aset bernilai tinggi.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-bi-600 hover:bg-bi-700 text-white font-semibold"
            >
              Masuk Dashboard Internal
            </Link>
            <Link
              href="/transparansi"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-bi-600 text-bi-700 font-semibold hover:bg-bi-50"
            >
              Pantau Cashflow Publik
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between gap-4 text-sm">
          <p>
            Copyright 2026 SIKAPDA | Sistem Informasi Keuangan, Aset, dan Pendapatan Daerah
          </p>
          <p className="inline-flex items-center">
            <TrendingUp className="h-4 w-4 mr-1" />
            Transparansi cashflow dan registri aset untuk masyarakat
          </p>
        </div>
      </footer>
    </div>
  );
}

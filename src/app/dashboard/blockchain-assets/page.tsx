"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  Car,
  CheckCircle2,
  Database,
  Fingerprint,
  House,
  Link2,
  Plus,
  RefreshCw,
  Search,
  Shield,
} from "lucide-react";
import {
  appendLedgerBlock,
  AssetDocumentType,
  AssetType,
  BlockchainAssetRecord,
  BlockchainLedgerBlock,
  blockchainLedger,
  createLedgerHash,
  estimateLuxuryAssetTax,
  luxuryAssetRegistry,
  verifyLedgerBlocks,
} from "@/lib/asset-blockchain-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const assetTypeOptions: AssetType[] = [
  "Mobil Mewah",
  "Motor Premium",
  "Rumah Mewah",
  "Apartemen Premium",
  "Kapal Pesiar",
];

const documentTypeOptions: AssetDocumentType[] = [
  "BPKB",
  "Sertifikat Hak Milik",
  "Sertifikat Hak Guna Bangunan",
  "Surat Registrasi Kapal",
];

const getAssetIcon = (assetType: AssetType) => {
  switch (assetType) {
    case "Mobil Mewah":
    case "Motor Premium":
      return <Car className="h-4 w-4" />;
    case "Rumah Mewah":
    case "Apartemen Premium":
      return <House className="h-4 w-4" />;
    case "Kapal Pesiar":
      return <Building2 className="h-4 w-4" />;
    default:
      return <Database className="h-4 w-4" />;
  }
};

const createTimestamp = () => {
  const now = new Date();
  const pad = (value: number) => value.toString().padStart(2, "0");

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export default function BlockchainAssetsPage() {
  const [assets, setAssets] =
    useState<BlockchainAssetRecord[]>(luxuryAssetRegistry);
  const [blocks, setBlocks] =
    useState<BlockchainLedgerBlock[]>(blockchainLedger);
  const [searchTerm, setSearchTerm] = useState("");
  const [assetFilter, setAssetFilter] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [verificationResult, setVerificationResult] = useState(
    verifyLedgerBlocks(blockchainLedger)
  );
  const [lastVerificationAt, setLastVerificationAt] = useState("Auto-check");
  const [form, setForm] = useState({
    assetName: "",
    assetType: "Mobil Mewah" as AssetType,
    documentType: "BPKB" as AssetDocumentType,
    ownerName: "",
    ownerId: "",
    jurisdiction: "",
    registryOffice: "",
    estimatedValue: "",
  });

  const filteredAssets = assets.filter((asset) => {
    const keyword = searchTerm.toLowerCase();
    const matchesKeyword =
      asset.assetName.toLowerCase().includes(keyword) ||
      asset.id.toLowerCase().includes(keyword) ||
      asset.ownerName.toLowerCase().includes(keyword) ||
      asset.documentType.toLowerCase().includes(keyword);
    const matchesType =
      assetFilter === "Semua" || asset.assetType === assetFilter;

    return matchesKeyword && matchesType;
  });

  const totalAssetValue = assets.reduce(
    (accumulator, asset) => accumulator + asset.estimatedValue,
    0
  );
  const totalPotentialTax = assets.reduce(
    (accumulator, asset) => accumulator + asset.yearlyTaxEstimate,
    0
  );
  const verifiedAssets = assets.filter(
    (asset) => asset.status === "On-chain"
  ).length;
  const latestBlocks = [...blocks]
    .sort((left, right) => right.blockNumber - left.blockNumber)
    .slice(0, 6);

  const runLedgerVerification = (candidateBlocks = blocks) => {
    const result = verifyLedgerBlocks(candidateBlocks);
    setVerificationResult(result);
    setLastVerificationAt(createTimestamp());
  };

  const handleRegisterAsset = (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !form.assetName ||
      !form.ownerName ||
      !form.ownerId ||
      !form.jurisdiction ||
      !form.registryOffice ||
      !form.estimatedValue
    ) {
      alert("Lengkapi data aset blockchain terlebih dahulu.");
      return;
    }

    const estimatedValue = Number(form.estimatedValue);
    const assetId = `AST-${String(assets.length + 1).padStart(3, "0")}`;
    const timestamp = createTimestamp();
    const documentHash = createLedgerHash(
      [
        assetId,
        form.assetName,
        form.documentType,
        form.ownerId,
        estimatedValue,
        form.registryOffice,
      ].join("|")
    );

    const nextBlock = appendLedgerBlock(blocks, {
      assetId,
      timestamp,
      action: "Tokenisasi aset bernilai tinggi",
      actor: form.registryOffice,
      validator: "Node Blockchain Pemda",
      blockNote:
        "Dokumen aset bernilai tinggi dicatat ke ledger untuk anti-tamper dan audit pajak.",
    });

    const nextAsset: BlockchainAssetRecord = {
      id: assetId,
      assetName: form.assetName,
      assetType: form.assetType,
      documentType: form.documentType,
      ownerName: form.ownerName,
      ownerId: form.ownerId,
      jurisdiction: form.jurisdiction,
      registryOffice: form.registryOffice,
      estimatedValue,
      yearlyTaxEstimate: estimateLuxuryAssetTax(form.assetType, estimatedValue),
      luxuryLabel: estimatedValue >= 10000000000 ? "Sangat Mewah" : "Mewah",
      documentHash,
      currentBlock: nextBlock.blockNumber,
      lastAction: nextBlock.action,
      lastUpdated: timestamp,
      status: "On-chain",
    };

    const updatedBlocks = [...blocks, nextBlock];
    setBlocks(updatedBlocks);
    setAssets((currentAssets) => [nextAsset, ...currentAssets]);
    runLedgerVerification(updatedBlocks);
    setShowForm(false);
    setForm({
      assetName: "",
      assetType: "Mobil Mewah",
      documentType: "BPKB",
      ownerName: "",
      ownerId: "",
      jurisdiction: "",
      registryOffice: "",
      estimatedValue: "",
    });
  };

  const handleRevalidateAsset = (assetId: string) => {
    const asset = assets.find((item) => item.id === assetId);
    if (!asset) {
      return;
    }

    const timestamp = createTimestamp();
    const action =
      asset.status === "Dalam Mutasi"
        ? "Finalisasi mutasi kepemilikan"
        : "Revalidasi hash dokumen";
    const validator =
      asset.status === "Dalam Mutasi"
        ? "Node Pengawas Mutasi"
        : "Node Auditor Bapenda";
    const note =
      asset.status === "Dalam Mutasi"
        ? "Mutasi kepemilikan ditutup dan status aset dinormalkan ke on-chain."
        : "Hash dokumen dan nilai appraisal aset diperiksa ulang tanpa perubahan kepemilikan.";

    const nextBlock = appendLedgerBlock(blocks, {
      assetId,
      timestamp,
      action,
      actor: asset.registryOffice,
      validator,
      blockNote: note,
    });
    const updatedBlocks = [...blocks, nextBlock];

    setBlocks(updatedBlocks);
    setAssets((currentAssets) =>
      currentAssets.map((currentAsset) =>
        currentAsset.id === assetId
          ? {
              ...currentAsset,
              currentBlock: nextBlock.blockNumber,
              lastAction: action,
              lastUpdated: timestamp,
              status: "On-chain",
            }
          : currentAsset
      )
    );
    runLedgerVerification(updatedBlocks);
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Registri Aset Blockchain
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            BPKB, sertifikat rumah, dan aset bernilai tinggi dicatat ke ledger
            anti-tamper untuk pajak, mutasi, dan audit.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => runLedgerVerification()}
            className="inline-flex items-center justify-center rounded-lg border border-bi-300 px-4 py-2 font-medium text-bi-700 hover:bg-bi-50"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Verifikasi Ledger
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center justify-center rounded-lg bg-bi-600 px-4 py-2 font-medium text-white hover:bg-bi-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tokenisasi Aset
          </button>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow">
          <div className="flex items-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bi-100">
              <Database className="h-6 w-6 text-bi-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-slate-500">Aset On-chain</p>
              <p className="text-xl font-semibold text-slate-900">
                {assets.length}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-bi-700">
            Mencakup BPKB, SHM, HGB, dan registrasi kapal
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow">
          <div className="flex items-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100">
              <Shield className="h-6 w-6 text-gold-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-slate-500">Nilai Aset Mewah</p>
              <p className="text-xl font-semibold text-slate-900">
                {formatCurrency(totalAssetValue)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-gold-700">
            Basis pemantauan objek pajak bernilai tinggi
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow">
          <div className="flex items-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100">
              <Link2 className="h-6 w-6 text-rose-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-slate-500">Potensi Pajak Tahunan</p>
              <p className="text-xl font-semibold text-slate-900">
                {formatCurrency(totalPotentialTax)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-rose-700">
            Estimasi dari aset mewah aktif di ledger
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow">
          <div className="flex items-center">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                verificationResult.valid ? "bg-bi-100" : "bg-rose-100"
              }`}
            >
              {verificationResult.valid ? (
                <CheckCircle2 className="h-6 w-6 text-bi-700" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-rose-700" />
              )}
            </div>
            <div className="ml-4">
              <p className="text-sm text-slate-500">Kesehatan Chain</p>
              <p className="text-xl font-semibold text-slate-900">
                {verificationResult.valid ? "Valid" : "Perlu Audit"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {verifiedAssets} aset berstatus on-chain | cek terakhir {lastVerificationAt}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow xl:col-span-2">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Daftar Aset Bernilai Tinggi
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Setiap aset memiliki hash dokumen dan jejak blok untuk audit.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Cari aset, dokumen, pemilik..."
                  className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-bi-600 focus:ring-bi-600 sm:w-72"
                />
              </div>
              <select
                value={assetFilter}
                onChange={(event) => setAssetFilter(event.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-bi-600 focus:ring-bi-600"
              >
                <option value="Semua">Semua Jenis</option>
                {assetTypeOptions.map((assetType) => (
                  <option key={assetType} value={assetType}>
                    {assetType}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left">Aset</th>
                  <th className="px-4 py-3 text-left">Dokumen</th>
                  <th className="px-4 py-3 text-left">Pemilik</th>
                  <th className="px-4 py-3 text-right">Nilai</th>
                  <th className="px-4 py-3 text-left">Hash</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map((asset) => (
                  <tr key={asset.id} className="align-top border-t border-slate-100">
                    <td className="px-4 py-4">
                      <div className="flex items-start">
                        <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-bi-50 text-bi-700">
                          {getAssetIcon(asset.assetType)}
                        </div>
                        <div className="ml-3">
                          <p className="font-medium text-slate-900">
                            {asset.assetName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {asset.id} | {asset.assetType}
                          </p>
                          <p className="mt-1 text-xs text-bi-700">
                            Block #{asset.currentBlock} | {asset.lastAction}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-slate-800">{asset.documentType}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {asset.registryOffice}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-slate-800">{asset.ownerName}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {asset.ownerId} | {asset.jurisdiction}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <p className="font-semibold text-slate-900">
                        {formatCurrency(asset.estimatedValue)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Pajak {formatCurrency(asset.yearlyTaxEstimate)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">
                        <Fingerprint className="mr-1.5 h-3.5 w-3.5" />
                        {asset.documentHash.slice(0, 14)}...
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        Update terakhir {asset.lastUpdated}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          asset.status === "On-chain"
                            ? "bg-bi-100 text-bi-800"
                            : asset.status === "Perlu Revalidasi"
                              ? "bg-gold-100 text-gold-800"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {asset.status}
                      </span>
                      <p className="mt-2 text-xs text-slate-500">
                        Kelas {asset.luxuryLabel}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => handleRevalidateAsset(asset.id)}
                        className="inline-flex items-center text-sm font-medium text-bi-700 hover:text-bi-800"
                      >
                        <RefreshCw className="mr-1.5 h-4 w-4" />
                        {asset.status === "Dalam Mutasi"
                          ? "Finalisasi Mutasi"
                          : "Revalidasi"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow">
            <h3 className="inline-flex items-center text-lg font-semibold text-slate-900">
              <Link2 className="mr-2 h-5 w-5 text-bi-700" />
              Integritas Ledger
            </h3>
            <div className="mt-4">
              <div
                className={`rounded-xl border p-4 ${
                  verificationResult.valid
                    ? "border-bi-200 bg-bi-50"
                    : "border-rose-200 bg-rose-50"
                }`}
              >
                <p
                  className={`font-semibold ${
                    verificationResult.valid ? "text-bi-800" : "text-rose-700"
                  }`}
                >
                  {verificationResult.valid
                    ? "Chain terverifikasi tanpa putus."
                    : `Anomali terdeteksi pada ${verificationResult.brokenBlockId}.`}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Ledger mengaitkan hash BPKB, sertifikat rumah, dan aset mewah
                  lain ke blok berurutan agar perubahan tidak bisa disisipkan
                  diam-diam.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow">
            <h3 className="inline-flex items-center text-lg font-semibold text-slate-900">
              <Database className="mr-2 h-5 w-5 text-bi-700" />
              Chain Explorer Mini
            </h3>
            <div className="mt-4 space-y-3">
              {latestBlocks.map((block) => (
                <div
                  key={block.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-slate-900">{block.id}</p>
                    <span className="rounded-full bg-bi-100 px-2 py-1 text-xs text-bi-700">
                      #{block.blockNumber}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{block.action}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {block.assetId} | {block.timestamp}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Prev {block.previousHash.slice(0, 12)}... {"->"} Hash{" "}
                    {block.hash.slice(0, 12)}...
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-gradient-to-br from-bi-800 to-bi-900 p-5 text-white shadow">
            <h3 className="text-lg font-semibold">Cakupan Blockchain Asset</h3>
            <div className="mt-4 space-y-3 text-sm text-bi-50">
              <p>
                BPKB kendaraan mewah dapat ditautkan ke hash dokumen untuk audit
                PKB dan mutasi kepemilikan.
              </p>
              <p>
                Sertifikat rumah atau apartemen premium dicatat on-chain untuk
                menjaga keaslian dan sinkronisasi data pajak.
              </p>
              <p>
                Aset mewah seperti kapal pesiar dapat dipantau sebagai objek
                pajak bernilai tinggi lintas instansi.
              </p>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="border-b border-slate-200 bg-bi-50 px-6 py-5">
              <h3 className="text-xl font-bold text-slate-900">
                Tokenisasi Dokumen Aset
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Buat hash dokumen dan tulis blok baru untuk BPKB, sertifikat
                rumah, atau aset mewah lainnya.
              </p>
            </div>

            <form onSubmit={handleRegisterAsset} className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Nama Aset
                  </label>
                  <input
                    type="text"
                    value={form.assetName}
                    onChange={(event) =>
                      setForm({ ...form, assetName: event.target.value })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                    placeholder="Contoh: Mercedes-Benz G63 AMG"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Nama Pemilik
                  </label>
                  <input
                    type="text"
                    value={form.ownerName}
                    onChange={(event) =>
                      setForm({ ...form, ownerName: event.target.value })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                    placeholder="Nama pemilik aset"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Jenis Aset
                  </label>
                  <select
                    value={form.assetType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        assetType: event.target.value as AssetType,
                      })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                  >
                    {assetTypeOptions.map((assetType) => (
                      <option key={assetType} value={assetType}>
                        {assetType}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Jenis Dokumen
                  </label>
                  <select
                    value={form.documentType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        documentType: event.target.value as AssetDocumentType,
                      })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                  >
                    {documentTypeOptions.map((documentType) => (
                      <option key={documentType} value={documentType}>
                        {documentType}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    NIK / NPWP Pemilik
                  </label>
                  <input
                    type="text"
                    value={form.ownerId}
                    onChange={(event) =>
                      setForm({ ...form, ownerId: event.target.value })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                    placeholder="Identitas pemilik"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Nilai Aset
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.estimatedValue}
                    onChange={(event) =>
                      setForm({ ...form, estimatedValue: event.target.value })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                    placeholder="1500000000"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Wilayah
                  </label>
                  <input
                    type="text"
                    value={form.jurisdiction}
                    onChange={(event) =>
                      setForm({ ...form, jurisdiction: event.target.value })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                    placeholder="Provinsi / kabupaten"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Instansi Registrasi
                  </label>
                  <input
                    type="text"
                    value={form.registryOffice}
                    onChange={(event) =>
                      setForm({ ...form, registryOffice: event.target.value })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-bi-600 focus:ring-bi-600"
                    placeholder="Samsat / BPN / Syahbandar"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Aset baru akan dibuatkan hash dokumen unik dan blok baru dengan
                validator `Node Blockchain Pemda`.
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-bi-600 px-4 py-2 text-white hover:bg-bi-700"
                >
                  Tulis ke Blockchain
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

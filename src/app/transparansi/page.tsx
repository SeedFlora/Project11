"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Building2,
  Camera,
  Eye,
  LoaderCircle,
  Users,
} from "lucide-react";
import ProjectMapPanel from "@/components/project-map-panel";
import {
  fetchProjectsFromApi,
  getDefaultProjects,
  loadStoredProjects,
  saveStoredProjects,
} from "@/lib/project-store";
import { publicCashflowFeed, taxpayerSegments } from "@/lib/regional-finance-data";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function TransparansiPage() {
  const [projects, setProjects] = useState(getDefaultProjects());
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [loadMessage, setLoadMessage] = useState(
    "Memuat proyek publik dari backend transparansi..."
  );

  const cashIn = publicCashflowFeed
    .filter((item) => item.direction === "IN")
    .reduce((acc, item) => acc + item.amount, 0);
  const cashOut = publicCashflowFeed
    .filter((item) => item.direction === "OUT")
    .reduce((acc, item) => acc + item.amount, 0);

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      setIsLoadingProjects(true);
      try {
        const serverProjects = await fetchProjectsFromApi();
        if (!active) return;
        setProjects(serverProjects);
        saveStoredProjects(serverProjects);
        setLoadMessage("Data proyek publik tersinkron dari backend SIKAPDA.");
      } catch {
        if (!active) return;
        const fallbackProjects = loadStoredProjects();
        setProjects(fallbackProjects);
        setLoadMessage(
          "Backend belum merespons. Portal menampilkan salinan proyek terakhir yang tersedia."
        );
      } finally {
        if (active) {
          setIsLoadingProjects(false);
        }
      }
    };

    void loadProjects();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (projects.length > 0 && !projects.some((project) => project.id === selectedProjectId)) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const featuredProjects = useMemo(() => projects.slice(0, 3), [projects]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-bi-700">Portal Transparansi Publik</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              Transparansi Cashflow IN/OUT Daerah
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Warga dapat memantau pendapatan pajak, realisasi belanja, progres proyek pembangunan,
              foto visual, koordinat GPS, dan timeline update proyek daerah.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-white"
          >
            <ArrowLeftRight className="mr-2 h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="inline-flex items-center text-sm font-medium text-slate-700">
            {isLoadingProjects ? (
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin text-bi-700" />
            ) : (
              <Building2 className="mr-2 h-4 w-4 text-bi-700" />
            )}
            {loadMessage}
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs uppercase tracking-wide text-slate-500">Total Cash In</p><p className="mt-2 text-2xl font-bold text-bi-700">{formatCurrency(cashIn)}</p><p className="mt-1 text-xs text-slate-500">Pendapatan dari pajak dan retribusi</p></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs uppercase tracking-wide text-slate-500">Total Cash Out</p><p className="mt-2 text-2xl font-bold text-rose-700">{formatCurrency(cashOut)}</p><p className="mt-1 text-xs text-slate-500">Belanja publik terpublikasi</p></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs uppercase tracking-wide text-slate-500">Saldo Publikasi</p><p className="mt-2 text-2xl font-bold text-slate-900">{formatCurrency(cashIn - cashOut)}</p><p className="mt-1 text-xs text-slate-500">Selisih arus kas pada feed transparansi</p></div>
        </div>

        <div className="mb-8">
          <ProjectMapPanel
            title="Peta Proyek yang Dibiayai Pajak"
            description="Klik marker untuk melihat proyek, titik GPS, sumber pembiayaan, dan detail anggaran yang dibuka ke publik."
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelect={setSelectedProjectId}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-2">
            <div className="border-b border-slate-200 px-5 py-4"><h2 className="inline-flex items-center font-semibold text-slate-900"><Eye className="mr-2 h-4 w-4 text-bi-700" />Feed Arus Kas Terpublikasi</h2></div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 text-left">Tanggal</th><th className="px-4 py-3 text-left">Arah</th><th className="px-4 py-3 text-left">Kategori</th><th className="px-4 py-3 text-left">Detail</th><th className="px-4 py-3 text-right">Nominal</th></tr></thead>
                <tbody>
                  {publicCashflowFeed.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-4 py-3 text-slate-700">{item.date}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-medium ${item.direction === "IN" ? "bg-bi-100 text-bi-700" : "bg-rose-100 text-rose-700"}`}>{item.direction}</span></td>
                      <td className="px-4 py-3 text-slate-700">{item.category}</td>
                      <td className="px-4 py-3 text-slate-900">{item.detail}</td>
                      <td className={`px-4 py-3 text-right font-semibold ${item.direction === "IN" ? "text-bi-700" : "text-rose-700"}`}>{item.direction === "IN" ? "+" : "-"}{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="inline-flex items-center font-semibold text-slate-900"><Users className="mr-2 h-4 w-4 text-bi-700" />Kontribusi Pajak Masyarakat</h3>
              <div className="mt-4 space-y-3">
                {taxpayerSegments.map((segment) => (
                  <div key={segment.segment} className="rounded-lg border border-slate-200 p-3">
                    <p className="text-sm font-medium text-slate-900">{segment.segment}</p>
                    <p className="mt-1 text-xs text-slate-500">{segment.payerCount.toLocaleString("id-ID")} pembayar | {segment.contribution}% kontribusi</p>
                    <p className="mt-1 text-sm font-semibold text-bi-700">{formatCurrency(segment.paidAmount)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="inline-flex items-center font-semibold text-slate-900"><Camera className="mr-2 h-4 w-4 text-bi-700" />Update Visual Proyek</h3>
              <p className="mt-2 text-xs text-slate-500">Publik dapat melihat proyek prioritas beserta riwayat foto progres, GPS, dan sumber dana.</p>
              <div className="mt-4 space-y-4">
                {featuredProjects.map((project) => (
                  <div key={project.id} className="overflow-hidden rounded-xl border border-slate-200">
                    <img src={project.fieldPhotoUrl} alt={project.fieldPhotoCaption} className="h-36 w-full object-cover" loading="lazy" />
                    <div className="p-3">
                      <div className="flex justify-between gap-3 text-sm"><span className="font-medium text-slate-900">{project.name}</span><span className="text-slate-600">{project.progress}%</span></div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-bi-600" style={{ width: `${project.progress}%` }} /></div>
                      <p className="mt-2 text-xs text-slate-500">{project.location} | manfaat {project.beneficiary}</p>
                      <p className="mt-1 text-xs text-slate-500">Sumber dana: {project.fundingSource}</p>
                      <div className="mt-3 space-y-2">
                        {project.photoTimeline.slice(0, 2).map((entry) => (
                          <div key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                            <p className="text-[11px] font-semibold text-slate-900">{entry.updatedAt}</p>
                            <p className="mt-1 text-[11px] text-slate-500">{entry.caption}</p>
                            <p className="mt-1 text-[11px] text-slate-400">Progres {entry.progress}% | {entry.credit}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

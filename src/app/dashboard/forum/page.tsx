"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Camera,
  LoaderCircle,
  MessageCircle,
  PencilLine,
  Plus,
  RefreshCcw,
  Search,
  Server,
  ThumbsUp,
  Upload,
} from "lucide-react";
import ProjectMapPanel from "@/components/project-map-panel";
import { InfrastructureProject } from "@/lib/regional-finance-data";
import {
  fetchProjectsFromApi,
  getDefaultProjects,
  loadStoredProjects,
  persistProjectsToApi,
  saveStoredProjects,
} from "@/lib/project-store";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatCoordinate = (value: number) => value.toFixed(6);

const getEmbedMapUrl = (lat: number, lon: number) => {
  const delta = 0.0035;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - delta}%2C${lat - delta}%2C${lon + delta}%2C${lat + delta}&layer=mapnik&marker=${lat}%2C${lon}`;
};

const createTimestamp = () => {
  const now = new Date();
  const pad = (value: number) => value.toString().padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

type Report = {
  id: number;
  title: string;
  location: string;
  reporter: string;
  detail: string;
  likes: number;
  status: "Terkirim" | "Ditindaklanjuti";
};

type ProjectDraft = {
  id: string;
  name: string;
  location: string;
  budget: string;
  realization: string;
  progress: string;
  beneficiary: string;
  fundingSource: string;
  latitude: string;
  longitude: string;
  pointName: string;
  fieldPhotoUrl: string;
  fieldPhotoCaption: string;
  fieldPhotoCredit: string;
};

const reportSeed: Report[] = [
  {
    id: 1,
    title: "Perlu rambu tambahan di Jalan Lingkar Barat",
    location: "Kecamatan Barat",
    reporter: "Warga RW 05",
    detail:
      "Setelah pengerasan jalan, mohon dipasang rambu keselamatan di tikungan utama.",
    likes: 32,
    status: "Ditindaklanjuti",
  },
  {
    id: 2,
    title: "Lampu jalan belum menyala di 2 titik",
    location: "Kecamatan Tengah",
    reporter: "Komunitas Pasar Induk",
    detail:
      "Pengadaan lampu jalan sudah tercatat selesai, namun dua titik dekat pasar masih gelap saat malam.",
    likes: 21,
    status: "Terkirim",
  },
];

const emptyDraft = (): ProjectDraft => ({
  id: "",
  name: "",
  location: "",
  budget: "",
  realization: "",
  progress: "0",
  beneficiary: "",
  fundingSource: "",
  latitude: "",
  longitude: "",
  pointName: "",
  fieldPhotoUrl: "",
  fieldPhotoCaption: "",
  fieldPhotoCredit: "Unggahan operator",
});

const toDraft = (project: InfrastructureProject): ProjectDraft => ({
  id: project.id,
  name: project.name,
  location: project.location,
  budget: String(project.budget),
  realization: String(project.realization),
  progress: String(project.progress),
  beneficiary: project.beneficiary,
  fundingSource: project.fundingSource,
  latitude: String(project.gps.latitude),
  longitude: String(project.gps.longitude),
  pointName: project.gps.pointName,
  fieldPhotoUrl: project.fieldPhotoUrl,
  fieldPhotoCaption: project.fieldPhotoCaption,
  fieldPhotoCredit: project.fieldPhotoCredit,
});

const nextProjectId = (projects: InfrastructureProject[]) => {
  const maxId = projects.reduce((highest, project) => {
    const numeric = Number(project.id.replace("PRO-", ""));
    return Number.isNaN(numeric) ? highest : Math.max(highest, numeric);
  }, 0);
  return `PRO-${String(maxId + 1).padStart(3, "0")}`;
};

const getProjectStatusClass = (status: InfrastructureProject["status"]) => {
  if (status === "Selesai") return "bg-bi-100 text-bi-700";
  if (status === "Berjalan") return "bg-blue-100 text-blue-700";
  return "bg-gold-100 text-gold-700";
};

export default function ForumPage() {
  const [projects, setProjects] = useState<InfrastructureProject[]>(
    getDefaultProjects()
  );
  const [reports, setReports] = useState<Report[]>(reportSeed);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [projectMode, setProjectMode] = useState<"create" | "edit">("create");
  const [draft, setDraft] = useState<ProjectDraft>(emptyDraft());
  const [reportDraft, setReportDraft] = useState({
    title: "",
    location: "",
    detail: "",
  });
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [syncMessage, setSyncMessage] = useState(
    "Menyiapkan data proyek transparansi..."
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const syncSequence = useRef(0);

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      setIsLoadingProjects(true);
      try {
        const serverProjects = await fetchProjectsFromApi();
        if (!active) return;
        setProjects(serverProjects);
        saveStoredProjects(serverProjects);
        setSyncMessage("Data proyek tersinkron dari backend SIKAPDA.");
      } catch {
        if (!active) return;
        const fallbackProjects = loadStoredProjects();
        setProjects(fallbackProjects);
        setSyncMessage(
          "Backend belum merespons. Data proyek tetap berjalan dari salinan browser ini."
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

  const filteredProjects = useMemo(() => {
    const keyword = searchTerm.toLowerCase();
    return projects.filter((project) => {
      const matchKeyword =
        project.name.toLowerCase().includes(keyword) ||
        project.location.toLowerCase().includes(keyword) ||
        project.id.toLowerCase().includes(keyword) ||
        project.fundingSource.toLowerCase().includes(keyword);
      const matchStatus =
        statusFilter === "Semua" || project.status === statusFilter;
      return matchKeyword && matchStatus;
    });
  }, [projects, searchTerm, statusFilter]);

  useEffect(() => {
    const candidate =
      filteredProjects.find((project) => project.id === selectedProjectId) ??
      filteredProjects[0] ??
      projects[0];

    if (candidate && candidate.id !== selectedProjectId) {
      setSelectedProjectId(candidate.id);
    }
  }, [filteredProjects, projects, selectedProjectId]);

  const selectedProject =
    filteredProjects.find((project) => project.id === selectedProjectId) ??
    projects.find((project) => project.id === selectedProjectId) ??
    null;

  const syncProjects = async (nextProjects: InfrastructureProject[]) => {
    const requestId = ++syncSequence.current;
    setIsSyncing(true);
    setSyncMessage("Menyimpan pembaruan proyek ke backend...");

    try {
      const savedProjects = await persistProjectsToApi(nextProjects);
      if (requestId !== syncSequence.current) return;
      setProjects(savedProjects);
      saveStoredProjects(savedProjects);
      setSyncMessage(
        "Data proyek, foto, GPS, dan timeline sudah tersimpan di backend SIKAPDA."
      );
    } catch {
      if (requestId !== syncSequence.current) return;
      saveStoredProjects(nextProjects);
      setSyncMessage(
        "Sinkron ke backend gagal. Perubahan tetap tersimpan di browser ini sebagai cadangan."
      );
    } finally {
      if (requestId === syncSequence.current) {
        setIsSyncing(false);
      }
    }
  };

  const updateProjects = (
    updater: (current: InfrastructureProject[]) => InfrastructureProject[]
  ) => {
    setProjects((current) => {
      const next = updater(current);
      saveStoredProjects(next);
      void syncProjects(next);
      return next;
    });
  };

  const reloadFromServer = async () => {
    setIsLoadingProjects(true);
    try {
      const serverProjects = await fetchProjectsFromApi();
      setProjects(serverProjects);
      saveStoredProjects(serverProjects);
      setSyncMessage("Data terbaru berhasil dimuat ulang dari backend.");
    } catch {
      setSyncMessage("Muat ulang gagal. Pastikan backend masih aktif.");
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const openCreateProject = () => {
    setProjectMode("create");
    setDraft(emptyDraft());
    setShowProjectForm(true);
  };

  const openEditProject = (project: InfrastructureProject) => {
    setProjectMode("edit");
    setDraft(toDraft(project));
    setShowProjectForm(true);
  };
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar proyek.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setDraft((current) => ({
        ...current,
        fieldPhotoUrl: result,
        fieldPhotoCredit: file.name,
        fieldPhotoCaption:
          current.fieldPhotoCaption || "Foto lapangan proyek dari operator.",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProject = (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !draft.name ||
      !draft.location ||
      !draft.budget ||
      !draft.beneficiary ||
      !draft.fundingSource ||
      !draft.latitude ||
      !draft.longitude ||
      !draft.pointName ||
      !draft.fieldPhotoUrl
    ) {
      alert("Lengkapi data proyek, foto, dan GPS terlebih dahulu.");
      return;
    }

    const budget = Number(draft.budget);
    const progress = Math.max(0, Math.min(100, Number(draft.progress)));
    const realization = draft.realization
      ? Number(draft.realization)
      : Math.round((budget * progress) / 100);
    const latitude = Number(draft.latitude);
    const longitude = Number(draft.longitude);

    if (
      [budget, progress, realization, latitude, longitude].some((value) =>
        Number.isNaN(value)
      )
    ) {
      alert("Anggaran, progres, realisasi, dan koordinat harus valid.");
      return;
    }

    const existingProject =
      projectMode === "edit"
        ? projects.find((project) => project.id === draft.id)
        : undefined;
    const id =
      projectMode === "edit" && draft.id ? draft.id : nextProjectId(projects);
    const timestamp = createTimestamp();
    const timelineEntry = {
      id: `${id}-timeline-${Date.now()}`,
      imageUrl: draft.fieldPhotoUrl,
      caption: draft.fieldPhotoCaption || "Foto progres proyek dari lapangan.",
      credit: draft.fieldPhotoCredit || "Unggahan operator",
      updatedAt: timestamp,
      progress,
    };
    const lastTimeline = existingProject?.photoTimeline[0];
    const shouldAppendTimeline =
      !lastTimeline ||
      lastTimeline.imageUrl !== timelineEntry.imageUrl ||
      lastTimeline.caption !== timelineEntry.caption ||
      lastTimeline.credit !== timelineEntry.credit ||
      lastTimeline.progress !== timelineEntry.progress;
    const photoTimeline = shouldAppendTimeline
      ? [timelineEntry, ...(existingProject?.photoTimeline ?? [])]
      : existingProject?.photoTimeline ?? [timelineEntry];

    const payload: InfrastructureProject = {
      id,
      name: draft.name,
      location: draft.location,
      budget,
      realization,
      progress,
      status: progress >= 100 ? "Selesai" : progress > 0 ? "Berjalan" : "Perencanaan",
      beneficiary: draft.beneficiary,
      fundingSource: draft.fundingSource,
      gps: { latitude, longitude, pointName: draft.pointName },
      fieldPhotoUrl: draft.fieldPhotoUrl,
      fieldPhotoCaption: timelineEntry.caption,
      fieldPhotoCredit: timelineEntry.credit,
      fieldPhotoUpdatedAt: timestamp,
      photoTimeline,
    };

    updateProjects((current) =>
      projectMode === "edit"
        ? current.map((project) => (project.id === id ? payload : project))
        : [payload, ...current]
    );

    setSelectedProjectId(id);
    setShowProjectForm(false);
    setDraft(emptyDraft());
  };

  const handleProgress = (id: string, value: number) => {
    updateProjects((current) =>
      current.map((project) => {
        if (project.id !== id) return project;
        const progress = Math.max(0, Math.min(100, value));
        return {
          ...project,
          progress,
          status: progress >= 100 ? "Selesai" : progress > 0 ? "Berjalan" : "Perencanaan",
          realization: Math.round((project.budget * progress) / 100),
        };
      })
    );
  };

  const handleReport = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reportDraft.title || !reportDraft.location || !reportDraft.detail) {
      alert("Lengkapi aspirasi publik terlebih dahulu.");
      return;
    }
    setReports((current) => [
      {
        id: current.length + 1,
        title: reportDraft.title,
        location: reportDraft.location,
        detail: reportDraft.detail,
        reporter: "Warga",
        likes: 0,
        status: "Terkirim",
      },
      ...current,
    ]);
    setShowReportForm(false);
    setReportDraft({ title: "", location: "", detail: "" });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proyek Publik</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau progres pembangunan daerah, foto lapangan, koordinat GPS,
            dan timeline visual proyek yang dibiayai pajak secara terbuka.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={reloadFromServer}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-white"
          >
            {isLoadingProjects ? (
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="mr-2 h-4 w-4" />
            )}
            Muat Ulang
          </button>
          <button
            onClick={openCreateProject}
            className="inline-flex items-center justify-center rounded-lg border border-bi-300 px-4 py-2 font-medium text-bi-700 hover:bg-bi-50"
          >
            <Plus className="mr-2 h-4 w-4" />
            Kelola Proyek
          </button>
          <button
            onClick={() => setShowReportForm(true)}
            className="inline-flex items-center justify-center rounded-lg bg-bi-600 px-4 py-2 font-medium text-white hover:bg-bi-700"
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            Kirim Aspirasi
          </button>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center text-sm font-medium text-slate-700">
              <Server className="mr-2 h-4 w-4 text-bi-700" />
              {syncMessage}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isSyncing
                ? "Sinkronisasi sedang berjalan."
                : "Perubahan proyek akan dipublikasikan ke portal transparansi setelah tersimpan."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-3 py-1">
              {projects.length} proyek aktif
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              {projects.reduce(
                (total, project) => total + project.photoTimeline.length,
                0
              )} update visual
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              GPS tervalidasi {projects.filter((project) => Boolean(project.gps.pointName)).length}
            </span>
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm"
              placeholder="Cari proyek berdasarkan nama, ID, lokasi, atau sumber dana..."
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option>Semua</option>
            <option>Perencanaan</option>
            <option>Berjalan</option>
            <option>Selesai</option>
          </select>
        </div>
      </div>

      <div className="mb-6">
        <ProjectMapPanel
          title="Peta Pengawasan Multi-Proyek"
          description="Setiap marker mewakili proyek pembangunan yang dibiayai pendapatan daerah. Klik titik untuk melihat lokasi, anggaran, dan sumber pembiayaannya."
          projects={filteredProjects.length > 0 ? filteredProjects : projects}
          selectedProjectId={selectedProjectId}
          onSelect={setSelectedProjectId}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow"
            >
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={project.fieldPhotoUrl}
                    alt={project.fieldPhotoCaption}
                    className="h-52 w-full object-cover"
                    loading="lazy"
                  />
                  <div className="border-t border-slate-200 p-3">
                    <p className="inline-flex items-center text-xs font-medium text-slate-700">
                      <Camera className="mr-1.5 h-3.5 w-3.5 text-bi-700" />
                      Foto progres terbaru
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {project.fieldPhotoCaption}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Sumber visual: {project.fieldPhotoCredit} | Update {project.fieldPhotoUpdatedAt}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        {project.id}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {project.location} | manfaat {project.beneficiary}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${getProjectStatusClass(
                          project.status
                        )}`}
                      >
                        {project.status}
                      </span>
                      <button
                        onClick={() => openEditProject(project)}
                        className="inline-flex items-center rounded-full border border-slate-200 p-2 text-slate-500 hover:border-bi-200 hover:text-bi-700"
                        title="Edit proyek"
                      >
                        <PencilLine className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>Progres</span>
                      <span className="font-semibold">{project.progress}%</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full bg-bi-600"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    <p className="text-slate-600">
                      Anggaran: <span className="font-semibold">{formatCurrency(project.budget)}</span>
                    </p>
                    <p className="text-slate-600">
                      Realisasi: <span className="font-semibold">{formatCurrency(project.realization)}</span>
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Titik GPS
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatCoordinate(project.gps.latitude)}, {formatCoordinate(project.gps.longitude)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {project.gps.pointName}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Sumber Pembiayaan
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {project.fundingSource}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        Proyek ini ditampilkan sebagai belanja yang berasal dari
                        pajak dan retribusi daerah.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                    <iframe
                      title={`Peta ${project.name}`}
                      src={getEmbedMapUrl(project.gps.latitude, project.gps.longitude)}
                      className="h-44 w-full"
                      loading="lazy"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label className="text-xs text-slate-500">
                      Update progres cepat:
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={project.progress}
                      onChange={(event) =>
                        handleProgress(project.id, Number(event.target.value))
                      }
                      className="w-48"
                    />
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      Geser ini untuk penyesuaian progres numerik.
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-bi-700">
                          Timeline Foto Progres
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Riwayat visual pekerjaan lapangan dan progres pada
                          tiap update.
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs text-slate-500">
                        {project.photoTimeline.length} update
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                      {project.photoTimeline.slice(0, 3).map((entry) => (
                        <div
                          key={entry.id}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                        >
                          <img
                            src={entry.imageUrl}
                            alt={entry.caption}
                            className="h-28 w-full object-cover"
                            loading="lazy"
                          />
                          <div className="p-3">
                            <p className="text-xs font-semibold text-slate-900">
                              {entry.updatedAt}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {entry.caption}
                            </p>
                            <p className="mt-2 text-[11px] text-slate-400">
                              Progres {entry.progress}% | {entry.credit}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredProjects.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
              Tidak ada proyek yang cocok dengan filter saat ini.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow">
            <h3 className="inline-flex items-center text-lg font-semibold text-slate-900">
              <Building2 className="mr-2 h-5 w-5 text-bi-700" />
              Ringkasan Proyek
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex justify-between">
                <span className="text-slate-600">Total proyek</span>
                <span className="font-semibold text-slate-900">
                  {projects.length}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-600">Sedang berjalan</span>
                <span className="font-semibold text-blue-700">
                  {projects.filter((project) => project.status === "Berjalan").length}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-600">Selesai</span>
                <span className="font-semibold text-bi-700">
                  {projects.filter((project) => project.status === "Selesai").length}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-600">Update visual</span>
                <span className="font-semibold text-slate-900">
                  {projects.reduce(
                    (total, project) => total + project.photoTimeline.length,
                    0
                  )}
                </span>
              </p>
            </div>
          </div>

          {selectedProject && (
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow">
              <h3 className="inline-flex items-center text-lg font-semibold text-slate-900">
                <Camera className="mr-2 h-5 w-5 text-bi-700" />
                Fokus Monitoring
              </h3>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                <img
                  src={selectedProject.fieldPhotoUrl}
                  alt={selectedProject.fieldPhotoCaption}
                  className="h-48 w-full object-cover"
                />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {selectedProject.name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {selectedProject.fieldPhotoCaption}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Titik {selectedProject.gps.pointName} | Progres {selectedProject.progress}%
              </p>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow">
            <h3 className="inline-flex items-center text-lg font-semibold text-slate-900">
              <MessageCircle className="mr-2 h-5 w-5 text-bi-700" />
              Aspirasi Warga
            </h3>
            <div className="mt-4 space-y-3">
              {reports.map((report) => (
                <div key={report.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-900">
                    {report.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {report.location} | {report.reporter}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">{report.detail}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        report.status === "Ditindaklanjuti"
                          ? "bg-bi-100 text-bi-700"
                          : "bg-gold-100 text-gold-700"
                      }`}
                    >
                      {report.status}
                    </span>
                    <button
                      onClick={() =>
                        setReports((current) =>
                          current.map((item) =>
                            item.id === report.id
                              ? { ...item, likes: item.likes + 1 }
                              : item
                          )
                        )
                      }
                      className="inline-flex items-center text-xs text-slate-600 hover:text-bi-700"
                    >
                      <ThumbsUp className="mr-1 h-3.5 w-3.5" />
                      {report.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showReportForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-xl font-bold text-slate-900">
              Kirim Aspirasi Proyek
            </h3>
            <form onSubmit={handleReport} className="space-y-4">
              <input
                type="text"
                value={reportDraft.title}
                onChange={(event) =>
                  setReportDraft({ ...reportDraft, title: event.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                placeholder="Judul aspirasi"
              />
              <input
                type="text"
                value={reportDraft.location}
                onChange={(event) =>
                  setReportDraft({ ...reportDraft, location: event.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                placeholder="Lokasi"
              />
              <textarea
                rows={4}
                value={reportDraft.detail}
                onChange={(event) =>
                  setReportDraft({ ...reportDraft, detail: event.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                placeholder="Detail aspirasi"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-bi-600 px-4 py-2 text-white hover:bg-bi-700"
                >
                  Kirim Aspirasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showProjectForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="border-b border-slate-200 bg-bi-50 px-6 py-5">
              <h3 className="text-xl font-bold text-slate-900">
                {projectMode === "edit"
                  ? "Edit Proyek Publik"
                  : "Tambah Proyek Publik"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Setiap simpanan akan memperbarui backend, portal transparansi,
                dan timeline foto progres proyek.
              </p>
            </div>
            <form onSubmit={handleSaveProject} className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="text"
                  value={draft.name}
                  onChange={(event) =>
                    setDraft({ ...draft, name: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Nama proyek"
                />
                <input
                  type="text"
                  value={draft.location}
                  onChange={(event) =>
                    setDraft({ ...draft, location: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Lokasi"
                />
                <input
                  type="number"
                  min={0}
                  value={draft.budget}
                  onChange={(event) =>
                    setDraft({ ...draft, budget: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Anggaran"
                />
                <input
                  type="number"
                  min={0}
                  value={draft.realization}
                  onChange={(event) =>
                    setDraft({ ...draft, realization: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Realisasi"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={draft.progress}
                  onChange={(event) =>
                    setDraft({ ...draft, progress: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Progres"
                />
                <input
                  type="text"
                  value={draft.beneficiary}
                  onChange={(event) =>
                    setDraft({ ...draft, beneficiary: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Penerima manfaat"
                />
                <input
                  type="text"
                  value={draft.fundingSource}
                  onChange={(event) =>
                    setDraft({ ...draft, fundingSource: event.target.value })
                  }
                  className="md:col-span-2 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Sumber pembiayaan"
                />
                <input
                  type="number"
                  step="0.000001"
                  value={draft.latitude}
                  onChange={(event) =>
                    setDraft({ ...draft, latitude: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Latitude"
                />
                <input
                  type="number"
                  step="0.000001"
                  value={draft.longitude}
                  onChange={(event) =>
                    setDraft({ ...draft, longitude: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Longitude"
                />
                <input
                  type="text"
                  value={draft.pointName}
                  onChange={(event) =>
                    setDraft({ ...draft, pointName: event.target.value })
                  }
                  className="md:col-span-2 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Nama titik GPS"
                />
                <label className="md:col-span-2 flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-bi-300 bg-bi-50 px-4 py-5 text-sm text-bi-700 hover:bg-bi-100">
                  <Upload className="mr-2 h-4 w-4" />
                  Pilih file gambar lapangan
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={draft.fieldPhotoUrl}
                  onChange={(event) =>
                    setDraft({ ...draft, fieldPhotoUrl: event.target.value })
                  }
                  className="md:col-span-2 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Atau URL foto"
                />
                <input
                  type="text"
                  value={draft.fieldPhotoCaption}
                  onChange={(event) =>
                    setDraft({ ...draft, fieldPhotoCaption: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Caption foto"
                />
                <input
                  type="text"
                  value={draft.fieldPhotoCredit}
                  onChange={(event) =>
                    setDraft({ ...draft, fieldPhotoCredit: event.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="Kredit foto"
                />
              </div>

              {draft.fieldPhotoUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={draft.fieldPhotoUrl}
                    alt="Preview proyek"
                    className="h-56 w-full object-cover"
                  />
                </div>
              )}

              {projectMode === "edit" &&
                draft.id &&
                projects.find((project) => project.id === draft.id)?.photoTimeline && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-bi-700">
                      Riwayat Foto Saat Ini
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                      {projects
                        .find((project) => project.id === draft.id)
                        ?.photoTimeline.slice(0, 3)
                        .map((entry) => (
                          <div
                            key={entry.id}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                          >
                            <img
                              src={entry.imageUrl}
                              alt={entry.caption}
                              className="h-28 w-full object-cover"
                            />
                            <div className="p-3 text-xs text-slate-500">
                              <p className="font-semibold text-slate-900">
                                {entry.updatedAt}
                              </p>
                              <p className="mt-1">{entry.caption}</p>
                              <p className="mt-1">Progres {entry.progress}%</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Foto, titik GPS, dan update progres akan disimpan ke backend
                lokal lalu muncul juga di portal transparansi publik dengan
                timeline visual.
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProjectForm(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-bi-600 px-4 py-2 text-white hover:bg-bi-700"
                >
                  Simpan Proyek
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

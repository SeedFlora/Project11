"use client";

import {
  ExternalLink,
  MapPin,
  MapPinned,
  Navigation,
  Wallet,
} from "lucide-react";
import { InfrastructureProject } from "@/lib/regional-finance-data";

type ProjectMapPanelProps = {
  description: string;
  projects: InfrastructureProject[];
  selectedProjectId: string | null;
  onSelect: (projectId: string) => void;
  title: string;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatCoordinate = (value: number) => value.toFixed(6);

const getMapUrl = (lat: number, lon: number) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`;

export default function ProjectMapPanel({
  description,
  projects,
  selectedProjectId,
  onSelect,
  title,
}: ProjectMapPanelProps) {
  const lats = projects.map((project) => project.gps.latitude);
  const lons = projects.map((project) => project.gps.longitude);
  const minLat = lats.length > 0 ? Math.min(...lats) : -6.3;
  const maxLat = lats.length > 0 ? Math.max(...lats) : -6.1;
  const minLon = lons.length > 0 ? Math.min(...lons) : 106.7;
  const maxLon = lons.length > 0 ? Math.max(...lons) : 106.9;
  const latRange = Math.max(maxLat - minLat, 0.01);
  const lonRange = Math.max(maxLon - minLon, 0.01);

  const points = projects.map((project) => ({
    project,
    left: 10 + ((project.gps.longitude - minLon) / lonRange) * 80,
    top: 12 + (1 - (project.gps.latitude - minLat) / latRange) * 70,
  }));

  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? projects[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="inline-flex items-center text-lg font-semibold text-slate-900">
          <MapPinned className="mr-2 h-5 w-5 text-bi-700" />
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1.6fr_0.9fr]">
        <div className="overflow-hidden rounded-2xl border border-bi-100 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.16),_transparent_32%),linear-gradient(135deg,#f8fbff_0%,#e8f0ff_55%,#eef4f7_100%)]">
          <div className="border-b border-bi-100 px-4 py-3 text-xs font-medium uppercase tracking-[0.2em] text-bi-700">
            Sebaran GPS Proyek
          </div>
          <div className="relative h-[320px] bg-[linear-gradient(to_right,rgba(15,47,87,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,47,87,0.08)_1px,transparent_1px)] bg-[size:44px_44px]">
            {points.map(({ project, left, top }) => {
              const active = project.id === selectedProject?.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelect(project.id)}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 transition ${
                    active
                      ? "border-gold-300 bg-gold-500 text-slate-950 shadow-lg shadow-gold-200/70"
                      : "border-white bg-bi-700 text-white shadow-md shadow-bi-900/15"
                  }`}
                  style={{ left: `${left}%`, top: `${top}%` }}
                  aria-label={`Pilih ${project.name}`}
                >
                  <span className="flex h-5 w-5 items-center justify-center text-[10px] font-bold">
                    {project.id.replace("PRO-", "")}
                  </span>
                  <span className="pointer-events-none absolute left-1/2 top-full mt-2 hidden w-44 -translate-x-1/2 rounded-lg bg-slate-900 px-2 py-1 text-left text-[11px] font-medium text-white shadow-lg group-hover:block">
                    {project.name}
                  </span>
                </button>
              );
            })}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-bi-100 bg-white/85 px-4 py-2 text-[11px] text-slate-500 backdrop-blur">
              <span>Koordinat berasal dari titik lapangan yang dipublikasikan operator.</span>
              <span>{projects.length} proyek dipantau</span>
            </div>
          </div>
        </div>

        {selectedProject ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bi-700">
              Fokus Titik Terpilih
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              {selectedProject.name}
            </h3>
            <p className="mt-2 inline-flex items-center text-sm text-slate-600">
              <MapPin className="mr-1.5 h-4 w-4 text-bi-700" />
              {selectedProject.location} | {selectedProject.gps.pointName}
            </p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Koordinat GPS
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatCoordinate(selectedProject.gps.latitude)},{" "}
                  {formatCoordinate(selectedProject.gps.longitude)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Anggaran dan progres
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatCurrency(selectedProject.budget)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Progres {selectedProject.progress}% | manfaat{" "}
                  {selectedProject.beneficiary}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="inline-flex items-center text-xs uppercase tracking-wide text-slate-500">
                  <Wallet className="mr-1.5 h-3.5 w-3.5 text-gold-600" />
                  Sumber pembiayaan
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {selectedProject.fundingSource}
                </p>
              </div>
            </div>
            <a
              href={getMapUrl(
                selectedProject.gps.latitude,
                selectedProject.gps.longitude
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center text-sm font-medium text-bi-700 hover:text-bi-800"
            >
              <Navigation className="mr-1.5 h-4 w-4" />
              Buka titik di OpenStreetMap
              <ExternalLink className="ml-1.5 h-4 w-4" />
            </a>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
            Belum ada data proyek untuk dipetakan.
          </div>
        )}
      </div>
    </div>
  );
}

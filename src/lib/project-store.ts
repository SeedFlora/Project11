import {
  InfrastructureProject,
  ProjectPhotoTimelineEntry,
  infrastructureProjects,
} from "@/lib/regional-finance-data";

export const PROJECT_STORAGE_KEY = "sikapda_projects";

const cloneTimelineEntry = (
  entry: ProjectPhotoTimelineEntry
): ProjectPhotoTimelineEntry => ({
  ...entry,
});

const cloneProject = (project: InfrastructureProject): InfrastructureProject => ({
  ...project,
  gps: { ...project.gps },
  photoTimeline: project.photoTimeline.map(cloneTimelineEntry),
});

const getFallbackProject = (): InfrastructureProject => ({
  id: "PRO-000",
  name: "",
  location: "",
  budget: 0,
  realization: 0,
  progress: 0,
  status: "Perencanaan",
  beneficiary: "",
  fundingSource: "",
  gps: {
    latitude: -6.2,
    longitude: 106.816666,
    pointName: "",
  },
  fieldPhotoUrl: "",
  fieldPhotoCaption: "",
  fieldPhotoCredit: "",
  fieldPhotoUpdatedAt: "",
  photoTimeline: [],
});

export const getDefaultProjects = (): InfrastructureProject[] =>
  infrastructureProjects.map(cloneProject);

const normalizeProject = (
  project: Partial<InfrastructureProject>,
  fallback: InfrastructureProject
): InfrastructureProject => ({
  ...cloneProject(fallback),
  ...project,
  gps: {
    ...fallback.gps,
    ...(project.gps ?? {}),
  },
  photoTimeline: Array.isArray(project.photoTimeline)
    ? project.photoTimeline
        .map((entry) => ({
          id:
            typeof entry?.id === "string" && entry.id.length > 0
              ? entry.id
              : `${fallback.id}-timeline-${Date.now()}`,
          imageUrl:
            typeof entry?.imageUrl === "string" ? entry.imageUrl : "",
          caption: typeof entry?.caption === "string" ? entry.caption : "",
          credit: typeof entry?.credit === "string" ? entry.credit : "",
          updatedAt:
            typeof entry?.updatedAt === "string" ? entry.updatedAt : "",
          progress:
            typeof entry?.progress === "number"
              ? entry.progress
              : fallback.progress,
        }))
        .filter((entry) => Boolean(entry.imageUrl))
    : fallback.photoTimeline.map(cloneTimelineEntry),
});

export const normalizeProjectList = (
  projects: Partial<InfrastructureProject>[]
): InfrastructureProject[] => {
  const defaults = getDefaultProjects();

  return projects.map((project) => {
    const projectId =
      typeof project?.id === "string" && project.id.length > 0
        ? project.id
        : "";
    const fallback =
      defaults.find((defaultProject) => defaultProject.id === projectId) ??
      getFallbackProject();

    const normalized = normalizeProject(project, fallback);

    if (normalized.photoTimeline.length > 0) {
      return normalized;
    }

    if (!normalized.fieldPhotoUrl) {
      return normalized;
    }

    return {
      ...normalized,
      photoTimeline: [
        {
          id: `${normalized.id}-timeline-bootstrap`,
          imageUrl: normalized.fieldPhotoUrl,
          caption: normalized.fieldPhotoCaption,
          credit: normalized.fieldPhotoCredit,
          updatedAt: normalized.fieldPhotoUpdatedAt,
          progress: normalized.progress,
        },
      ],
    };
  });
};

export const loadStoredProjects = (): InfrastructureProject[] => {
  const defaults = getDefaultProjects();

  if (typeof window === "undefined") {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return defaults;
    }

    return normalizeProjectList(parsed);
  } catch {
    return defaults;
  }
};

export const saveStoredProjects = (projects: InfrastructureProject[]) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projects));
};

export const fetchProjectsFromApi = async (): Promise<InfrastructureProject[]> => {
  const response = await fetch("/api/projects", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Gagal memuat data proyek dari server.");
  }

  const payload = (await response.json()) as {
    projects?: Partial<InfrastructureProject>[];
  };

  if (!Array.isArray(payload.projects)) {
    return getDefaultProjects();
  }

  return normalizeProjectList(payload.projects);
};

export const persistProjectsToApi = async (
  projects: InfrastructureProject[]
): Promise<InfrastructureProject[]> => {
  const response = await fetch("/api/projects", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ projects }),
  });

  if (!response.ok) {
    throw new Error("Gagal menyimpan data proyek ke server.");
  }

  const payload = (await response.json()) as {
    projects?: Partial<InfrastructureProject>[];
  };

  if (!Array.isArray(payload.projects)) {
    return projects;
  }

  return normalizeProjectList(payload.projects);
};

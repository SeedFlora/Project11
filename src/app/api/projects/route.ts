import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { InfrastructureProject } from "@/lib/regional-finance-data";
import {
  getDefaultProjects,
  normalizeProjectList,
} from "@/lib/project-store";

export const dynamic = "force-dynamic";

const dataDirectory = path.join(process.cwd(), "data");
const dataFilePath = path.join(dataDirectory, "projects.json");

const writeProjects = async (projects: InfrastructureProject[]) => {
  await fs.mkdir(dataDirectory, { recursive: true });
  await fs.writeFile(
    dataFilePath,
    JSON.stringify(projects, null, 2),
    "utf8"
  );
};

const readProjects = async (): Promise<InfrastructureProject[]> => {
  try {
    const raw = await fs.readFile(dataFilePath, "utf8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      const defaults = getDefaultProjects();
      await writeProjects(defaults);
      return defaults;
    }

    return normalizeProjectList(parsed);
  } catch {
    const defaults = getDefaultProjects();
    await writeProjects(defaults);
    return defaults;
  }
};

export async function GET() {
  const projects = await readProjects();
  return NextResponse.json({ projects });
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as {
      projects?: Partial<InfrastructureProject>[];
    };

    if (!Array.isArray(body.projects)) {
      return NextResponse.json(
        { error: "Payload projects harus berupa array." },
        { status: 400 }
      );
    }

    const normalizedProjects = normalizeProjectList(body.projects);
    await writeProjects(normalizedProjects);

    return NextResponse.json({ projects: normalizedProjects });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses pembaruan data proyek." },
      { status: 500 }
    );
  }
}

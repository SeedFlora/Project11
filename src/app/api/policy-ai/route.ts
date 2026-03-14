import { NextResponse } from "next/server";
import {
  formatContextForPrompt,
  isTaxDomainQuestion,
  retrieveTaxContext,
  TaxKnowledgeChunk,
} from "@/lib/tax-rag";

export const runtime = "nodejs";

type ChatRequest = {
  message?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
};

const OLLAMA_BASE_URL = process.env.SIKAPDA_OLLAMA_URL || "http://127.0.0.1:11434";
const DEFAULT_MODEL = process.env.SIKAPDA_LOCAL_MODEL || "qwen2.5:3b";

const OUT_OF_SCOPE_MESSAGE =
  "Maaf, saya hanya melayani pertanyaan seputar pajak dan pendapatan daerah. Silakan ajukan topik terkait pajak/retribusi.";

const buildTaxOnlyPrompt = (
  userMessage: string,
  contextChunks: TaxKnowledgeChunk[],
  history: ChatRequest["history"]
) => {
  const shortHistory = (history || []).slice(-6);
  const historyBlock =
    shortHistory.length === 0
      ? "Tidak ada riwayat."
      : shortHistory
          .map((msg) => `${msg.role === "user" ? "Pengguna" : "Asisten"}: ${msg.content}`)
          .join("\n");

  return `
Anda adalah "SIKAPDA Policy AI", asisten khusus topik pajak dan pendapatan daerah.

Aturan keras:
1) Hanya jawab jika pertanyaan berada di domain pajak/retribusi/tata kelola pendapatan daerah.
2) Jika di luar domain, jawab persis:
"${OUT_OF_SCOPE_MESSAGE}"
3) Gunakan konteks yang diberikan. Jika konteks kurang, katakan data belum cukup.
4) Bahasa: Indonesia.
5) Jawaban ringkas, operasional, dan dapat ditindaklanjuti.
6) Tambahkan sitasi chunk di akhir kalimat penting, format: [TX-001].

Riwayat:
${historyBlock}

Konteks RAG:
${formatContextForPrompt(contextChunks)}

Pertanyaan pengguna:
${userMessage}
`;
};

const callLocalModel = async (prompt: string) => {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.1,
      },
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Ollama API error: ${response.status} ${details}`);
  }

  const payload = await response.json();
  const text = typeof payload?.response === "string" ? payload.response.trim() : "";
  if (!text) {
    throw new Error("Model tidak mengembalikan teks jawaban");
  }

  return text;
};

const buildFallbackAnswer = (chunks: TaxKnowledgeChunk[]) => {
  if (chunks.length === 0) {
    return "Data referensi belum cukup untuk menjawab pertanyaan ini secara akurat.";
  }

  const points = chunks
    .slice(0, 3)
    .map((chunk) => `- ${chunk.title}: ${chunk.content} [${chunk.id}]`)
    .join("\n");

  return `Saya jawab berdasarkan basis pengetahuan pajak yang tersedia:\n${points}`;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequest;
    const userMessage = (body.message || "").trim();

    if (!userMessage) {
      return NextResponse.json(
        { error: "Pertanyaan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const inDomain = isTaxDomainQuestion(userMessage);
    if (!inDomain) {
      return NextResponse.json({
        answer: OUT_OF_SCOPE_MESSAGE,
        inDomain: false,
        model: "policy-guard",
        citations: [],
      });
    }

    const contexts = retrieveTaxContext(userMessage);
    if (contexts.length === 0) {
      return NextResponse.json({
        answer:
          "Saya hanya bisa menjawab topik pajak. Untuk pertanyaan ini, konteks pajak belum cukup. Mohon jelaskan jenis pajak atau proses pemungutan yang dimaksud.",
        inDomain: true,
        model: "policy-guard",
        citations: [],
      });
    }

    const prompt = buildTaxOnlyPrompt(userMessage, contexts, body.history);

    let answer = "";
    let modelUsed = DEFAULT_MODEL;
    let debugReason = "";
    try {
      answer = await callLocalModel(prompt);
    } catch (error) {
      modelUsed = "fallback-rag";
      debugReason = error instanceof Error ? error.message : String(error);
      answer = buildFallbackAnswer(contexts);
      console.error("Policy AI fallback:", error);
    }

    return NextResponse.json({
      answer,
      inDomain: true,
      model: modelUsed,
      citations: contexts.map((chunk) => ({
        id: chunk.id,
        title: chunk.title,
        source: chunk.source,
      })),
      ...(debugReason ? { debug: debugReason } : {}),
    });
  } catch (error) {
    console.error("Policy AI error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses pertanyaan." },
      { status: 500 }
    );
  }
}

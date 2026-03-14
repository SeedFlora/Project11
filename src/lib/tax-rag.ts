export type TaxKnowledgeChunk = {
  id: string;
  title: string;
  content: string;
  source: string;
  keywords: string[];
};

export const TAX_DOMAIN_KEYWORDS = [
  "pajak",
  "retribusi",
  "pad",
  "pendapatan asli daerah",
  "bapenda",
  "djp",
  "npwp",
  "nppd",
  "objek pajak",
  "subjek pajak",
  "pkb",
  "bbnkb",
  "bphtb",
  "pbb",
  "ppn",
  "pph",
  "spt",
  "e-billing",
  "tunggakan",
  "kepatuhan",
  "pemungutan",
  "insentif pajak",
  "denda pajak",
  "surat ketetapan",
  "perda pajak",
];

export const TAX_KNOWLEDGE_BASE: TaxKnowledgeChunk[] = [
  {
    id: "TX-001",
    title: "Prinsip Umum Pendapatan Pajak Daerah",
    content:
      "Pajak daerah merupakan kontribusi wajib masyarakat atau badan kepada daerah yang dipungut berdasarkan peraturan daerah, bersifat memaksa sesuai ketentuan, tanpa imbalan langsung, dan digunakan untuk kebutuhan daerah serta pelayanan publik.",
    source: "Rangkuman praktik umum pemungutan pajak daerah",
    keywords: ["pajak daerah", "perda", "kontribusi wajib", "pelayanan publik"],
  },
  {
    id: "TX-002",
    title: "Siklus Smart Revenue Collection",
    content:
      "Alur pemungutan yang sehat: pendataan objek pajak, penetapan kewajiban, pembayaran digital (VA/QRIS/portal), verifikasi setoran, rekonsiliasi bank, dan publikasi agregat cashflow masuk untuk transparansi.",
    source: "Rancangan proses SIKAPDA",
    keywords: ["pendataan", "penetapan", "pembayaran digital", "verifikasi", "rekonsiliasi"],
  },
  {
    id: "TX-003",
    title: "Kepatuhan Wajib Pajak",
    content:
      "Strategi peningkatan kepatuhan meliputi segmentasi wajib pajak berdasarkan risiko, notifikasi jatuh tempo otomatis, kanal pembayaran mudah, serta tindak lanjut terhadap tunggakan secara bertahap dan terdokumentasi.",
    source: "Best practice kepatuhan pajak daerah",
    keywords: ["kepatuhan", "tunggakan", "segmentasi", "jatuh tempo"],
  },
  {
    id: "TX-004",
    title: "Indikator Risiko Kebocoran",
    content:
      "Indikator awal risiko kebocoran antara lain: lonjakan koreksi manual tanpa justifikasi, selisih setoran dengan mutasi bank, keterlambatan verifikasi berulang, dan transaksi kanal tunai yang tinggi pada area yang sudah terdigitalisasi.",
    source: "Pedoman pengawasan internal pendapatan",
    keywords: ["kebocoran", "fraud", "koreksi manual", "mutasi bank", "verifikasi"],
  },
  {
    id: "TX-005",
    title: "Transparansi untuk Masyarakat",
    content:
      "Publikasi yang dianjurkan untuk warga: total cashflow masuk-keluar per periode, kategori pajak utama, ringkasan penggunaan dana untuk program publik, status verifikasi data, dan progres proyek yang dibiayai dari pendapatan daerah.",
    source: "Standar dashboard transparansi publik",
    keywords: ["transparansi", "cashflow", "publikasi", "warga", "proyek publik"],
  },
  {
    id: "TX-006",
    title: "Batasan Jawaban Asisten",
    content:
      "Asisten kebijakan SIKAPDA hanya menjawab pertanyaan terkait pajak, retribusi, kepatuhan, pemungutan, dan tata kelola pendapatan daerah. Pertanyaan di luar domain harus ditolak dengan sopan.",
    source: "Kebijakan produk SIKAPDA",
    keywords: ["batasan", "domain", "pajak saja", "tolak pertanyaan"],
  },
];

const tokenize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export const isTaxDomainQuestion = (question: string) => {
  const normalized = question.toLowerCase();
  return TAX_DOMAIN_KEYWORDS.some((keyword) => normalized.includes(keyword));
};

export const retrieveTaxContext = (question: string, topK = 4) => {
  const questionTokens = new Set(tokenize(question));

  const scored = TAX_KNOWLEDGE_BASE.map((chunk) => {
    const keywordScore = chunk.keywords.reduce(
      (acc, keyword) => (question.toLowerCase().includes(keyword) ? acc + 2 : acc),
      0
    );
    const tokenOverlap = tokenize(chunk.content).reduce(
      (acc, token) => (questionTokens.has(token) ? acc + 1 : acc),
      0
    );

    return {
      chunk,
      score: keywordScore + tokenOverlap,
    };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored.map((item) => item.chunk);
};

export const formatContextForPrompt = (chunks: TaxKnowledgeChunk[]) =>
  chunks
    .map(
      (chunk) =>
        `[${chunk.id}] ${chunk.title}\nSumber: ${chunk.source}\nKonten: ${chunk.content}`
    )
    .join("\n\n");

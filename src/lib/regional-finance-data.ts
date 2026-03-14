export type RevenueRecord = {
  id: string;
  date: string;
  type: string;
  payer: string;
  region: string;
  amount: number;
  channel: string;
  status: "Terverifikasi" | "Menunggu Verifikasi";
};

export type SpendingRecord = {
  id: string;
  date: string;
  program: string;
  category: string;
  location: string;
  amount: number;
  progress: number;
  status: "Perencanaan" | "Berjalan" | "Selesai";
};

export type InfrastructureProject = {
  id: string;
  name: string;
  location: string;
  budget: number;
  realization: number;
  progress: number;
  status: "Perencanaan" | "Berjalan" | "Selesai";
  beneficiary: string;
  fundingSource: string;
  gps: {
    latitude: number;
    longitude: number;
    pointName: string;
  };
  fieldPhotoUrl: string;
  fieldPhotoCaption: string;
  fieldPhotoCredit: string;
  fieldPhotoUpdatedAt: string;
  photoTimeline: ProjectPhotoTimelineEntry[];
};

export type ProjectPhotoTimelineEntry = {
  id: string;
  imageUrl: string;
  caption: string;
  credit: string;
  updatedAt: string;
  progress: number;
};

const createInitialTimeline = (
  projectId: string,
  imageUrl: string,
  caption: string,
  credit: string,
  updatedAt: string,
  progress: number
): ProjectPhotoTimelineEntry[] => [
  {
    id: `${projectId}-timeline-1`,
    imageUrl,
    caption,
    credit,
    updatedAt,
    progress,
  },
];

export const monthlyCashflow = [
  { month: "Jan", pendapatan: 132000000000, belanja: 121000000000 },
  { month: "Feb", pendapatan: 145000000000, belanja: 128000000000 },
  { month: "Mar", pendapatan: 151000000000, belanja: 137500000000 },
  { month: "Apr", pendapatan: 149500000000, belanja: 141200000000 },
  { month: "Mei", pendapatan: 158400000000, belanja: 146000000000 },
  { month: "Jun", pendapatan: 162700000000, belanja: 151300000000 },
];

export const revenueRecords: RevenueRecord[] = [
  {
    id: "REV-001",
    date: "2026-03-01",
    type: "Pajak Kendaraan Bermotor",
    payer: "Wajib Pajak Individu",
    region: "Kota Inti",
    amount: 2150000000,
    channel: "VA Bank Daerah",
    status: "Terverifikasi",
  },
  {
    id: "REV-002",
    date: "2026-03-02",
    type: "Pajak Hotel & Restoran",
    payer: "Pelaku Usaha",
    region: "Zona Wisata",
    amount: 1840000000,
    channel: "QRIS Pemda",
    status: "Terverifikasi",
  },
  {
    id: "REV-003",
    date: "2026-03-03",
    type: "Retribusi Pasar",
    payer: "Pedagang Pasar",
    region: "Kecamatan Timur",
    amount: 420000000,
    channel: "Loket Digital",
    status: "Menunggu Verifikasi",
  },
  {
    id: "REV-004",
    date: "2026-03-04",
    type: "BPHTB",
    payer: "Transaksi Properti",
    region: "Kecamatan Selatan",
    amount: 1260000000,
    channel: "VA Bank Daerah",
    status: "Terverifikasi",
  },
  {
    id: "REV-005",
    date: "2026-03-05",
    type: "Pajak Reklame",
    payer: "Perusahaan Iklan",
    region: "Koridor Perkotaan",
    amount: 710000000,
    channel: "Portal Wajib Pajak",
    status: "Terverifikasi",
  },
];

export const spendingRecords: SpendingRecord[] = [
  {
    id: "BLJ-001",
    date: "2026-03-01",
    program: "Pembangunan Jalan Lingkar Barat",
    category: "Infrastruktur Jalan",
    location: "Kecamatan Barat",
    amount: 5600000000,
    progress: 62,
    status: "Berjalan",
  },
  {
    id: "BLJ-002",
    date: "2026-03-02",
    program: "Revitalisasi Puskesmas Kecamatan Tengah",
    category: "Kesehatan",
    location: "Kecamatan Tengah",
    amount: 2150000000,
    progress: 44,
    status: "Berjalan",
  },
  {
    id: "BLJ-003",
    date: "2026-03-03",
    program: "Pengadaan Lampu Jalan Hemat Energi",
    category: "Layanan Publik",
    location: "6 Kecamatan",
    amount: 980000000,
    progress: 100,
    status: "Selesai",
  },
  {
    id: "BLJ-004",
    date: "2026-03-04",
    program: "Normalisasi Drainase Kota",
    category: "Infrastruktur Air",
    location: "Kecamatan Utara",
    amount: 1730000000,
    progress: 18,
    status: "Berjalan",
  },
  {
    id: "BLJ-005",
    date: "2026-03-05",
    program: "Pembangunan Sentra Ekonomi Rakyat",
    category: "Ekonomi Daerah",
    location: "Kecamatan Timur",
    amount: 1250000000,
    progress: 8,
    status: "Perencanaan",
  },
];

export const infrastructureProjects: InfrastructureProject[] = [
  {
    id: "PRO-001",
    name: "Jalan Lingkar Barat Tahap 2",
    location: "Kecamatan Barat",
    budget: 9200000000,
    realization: 5700000000,
    progress: 62,
    status: "Berjalan",
    beneficiary: "58.000 warga",
    fundingSource: "Pajak Kendaraan Bermotor dan Retribusi Daerah",
    gps: {
      latitude: -6.197214,
      longitude: 106.731842,
      pointName: "STA 2+400 Koridor Barat",
    },
    fieldPhotoUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Road%20construction%2001.jpg",
    fieldPhotoCaption: "Foto progres pekerjaan jalan (demo visual).",
    fieldPhotoCredit: "Wikimedia Commons",
    fieldPhotoUpdatedAt: "2026-03-05 09:40",
    photoTimeline: createInitialTimeline(
      "PRO-001",
      "https://commons.wikimedia.org/wiki/Special:FilePath/Road%20construction%2001.jpg",
      "Foto progres pekerjaan jalan (demo visual).",
      "Wikimedia Commons",
      "2026-03-05 09:40",
      62
    ),
  },
  {
    id: "PRO-002",
    name: "Jembatan Sungai Cempaka",
    location: "Kecamatan Utara",
    budget: 4100000000,
    realization: 1290000000,
    progress: 31,
    status: "Berjalan",
    beneficiary: "21.500 warga",
    fundingSource: "Pajak Hotel, Restoran, dan Transfer Pendukung Daerah",
    gps: {
      latitude: -6.142663,
      longitude: 106.816913,
      pointName: "Pier Utara Sungai Cempaka",
    },
    fieldPhotoUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Atwater%20Village%20Pedestrian%20Bridge%20construction%202019.jpg",
    fieldPhotoCaption: "Foto progres pekerjaan jembatan (demo visual).",
    fieldPhotoCredit: "Wikimedia Commons",
    fieldPhotoUpdatedAt: "2026-03-04 14:10",
    photoTimeline: createInitialTimeline(
      "PRO-002",
      "https://commons.wikimedia.org/wiki/Special:FilePath/Atwater%20Village%20Pedestrian%20Bridge%20construction%202019.jpg",
      "Foto progres pekerjaan jembatan (demo visual).",
      "Wikimedia Commons",
      "2026-03-04 14:10",
      31
    ),
  },
  {
    id: "PRO-003",
    name: "Drainase Kawasan Pasar Induk",
    location: "Kecamatan Tengah",
    budget: 2300000000,
    realization: 2300000000,
    progress: 100,
    status: "Selesai",
    beneficiary: "37.000 warga",
    fundingSource: "Retribusi Pasar dan Belanja Infrastruktur Air",
    gps: {
      latitude: -6.176588,
      longitude: 106.827145,
      pointName: "Zona Drainase Pasar Induk Blok C",
    },
    fieldPhotoUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Drain%20system%20construction%2001.jpg",
    fieldPhotoCaption: "Foto dokumentasi drainase pasar (demo visual).",
    fieldPhotoCredit: "Wikimedia Commons",
    fieldPhotoUpdatedAt: "2026-03-03 16:25",
    photoTimeline: createInitialTimeline(
      "PRO-003",
      "https://commons.wikimedia.org/wiki/Special:FilePath/Drain%20system%20construction%2001.jpg",
      "Foto dokumentasi drainase pasar (demo visual).",
      "Wikimedia Commons",
      "2026-03-03 16:25",
      100
    ),
  },
  {
    id: "PRO-004",
    name: "RTH & Taman Kota",
    location: "Kecamatan Selatan",
    budget: 1450000000,
    realization: 280000000,
    progress: 19,
    status: "Berjalan",
    beneficiary: "15.700 warga",
    fundingSource: "Pajak Reklame dan Program Ruang Terbuka Hijau",
    gps: {
      latitude: -6.234715,
      longitude: 106.802948,
      pointName: "Area Taman Selatan Tahap 1",
    },
    fieldPhotoUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Miyashita%20Park%20-%20construction%20-%20digitalcamera%20-%20Feb%2010%202019.jpg",
    fieldPhotoCaption: "Foto progres penataan taman kota (demo visual).",
    fieldPhotoCredit: "Wikimedia Commons",
    fieldPhotoUpdatedAt: "2026-03-02 11:50",
    photoTimeline: createInitialTimeline(
      "PRO-004",
      "https://commons.wikimedia.org/wiki/Special:FilePath/Miyashita%20Park%20-%20construction%20-%20digitalcamera%20-%20Feb%2010%202019.jpg",
      "Foto progres penataan taman kota (demo visual).",
      "Wikimedia Commons",
      "2026-03-02 11:50",
      19
    ),
  },
];

export const taxpayerSegments = [
  {
    segment: "Wajib Pajak Individu",
    payerCount: 34520,
    paidAmount: 6150000000,
    contribution: 32,
  },
  {
    segment: "Pelaku Usaha Mikro & Menengah",
    payerCount: 12240,
    paidAmount: 4820000000,
    contribution: 25,
  },
  {
    segment: "Perusahaan Menengah & Besar",
    payerCount: 1890,
    paidAmount: 6270000000,
    contribution: 33,
  },
  {
    segment: "Retribusi Layanan Publik",
    payerCount: 90200,
    paidAmount: 1890000000,
    contribution: 10,
  },
];

export const publicCashflowFeed = [
  {
    id: "CF-2401",
    date: "2026-03-01",
    direction: "IN",
    category: "Pajak Daerah",
    detail: "Pajak Kendaraan Bermotor",
    amount: 2150000000,
  },
  {
    id: "CF-2402",
    date: "2026-03-01",
    direction: "OUT",
    category: "Belanja Infrastruktur",
    detail: "Termin 3 Jalan Lingkar Barat",
    amount: 1280000000,
  },
  {
    id: "CF-2403",
    date: "2026-03-02",
    direction: "IN",
    category: "Pajak Daerah",
    detail: "Pajak Hotel & Restoran",
    amount: 1840000000,
  },
  {
    id: "CF-2404",
    date: "2026-03-02",
    direction: "OUT",
    category: "Belanja Kesehatan",
    detail: "Revitalisasi Puskesmas Tengah",
    amount: 430000000,
  },
  {
    id: "CF-2405",
    date: "2026-03-03",
    direction: "OUT",
    category: "Belanja Layanan Publik",
    detail: "Pengadaan Lampu Jalan",
    amount: 225000000,
  },
];

export type AssetType =
  | "Mobil Mewah"
  | "Motor Premium"
  | "Rumah Mewah"
  | "Apartemen Premium"
  | "Kapal Pesiar";

export type AssetDocumentType =
  | "BPKB"
  | "Sertifikat Hak Milik"
  | "Sertifikat Hak Guna Bangunan"
  | "Surat Registrasi Kapal";

export type AssetRegistryStatus =
  | "On-chain"
  | "Perlu Revalidasi"
  | "Dalam Mutasi";

export type BlockchainAssetRecord = {
  id: string;
  assetName: string;
  assetType: AssetType;
  documentType: AssetDocumentType;
  ownerName: string;
  ownerId: string;
  jurisdiction: string;
  registryOffice: string;
  estimatedValue: number;
  yearlyTaxEstimate: number;
  luxuryLabel: "Mewah" | "Sangat Mewah";
  documentHash: string;
  currentBlock: number;
  lastAction: string;
  lastUpdated: string;
  status: AssetRegistryStatus;
};

export type BlockchainLedgerBlock = {
  id: string;
  blockNumber: number;
  assetId: string;
  timestamp: string;
  action: string;
  actor: string;
  validator: string;
  previousHash: string;
  hash: string;
  blockNote: string;
};

type AssetSeed = Omit<
  BlockchainAssetRecord,
  "documentHash" | "currentBlock" | "lastAction" | "lastUpdated"
>;

type LedgerSeed = Omit<
  BlockchainLedgerBlock,
  "id" | "blockNumber" | "previousHash" | "hash"
>;

const GENESIS_HASH = "0x0000000000000000";

export const createLedgerHash = (input: string) => {
  let hashA = 2166136261;
  let hashB = 16777619;

  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index);
    hashA ^= code;
    hashA = Math.imul(hashA, 16777619);
    hashB ^= code + index;
    hashB = Math.imul(hashB, 1099511627);
  }

  const normalizedA = (hashA >>> 0).toString(16).padStart(8, "0");
  const normalizedB = (hashB >>> 0).toString(16).padStart(8, "0");
  return `0x${normalizedA}${normalizedB}`;
};

export const estimateLuxuryAssetTax = (
  assetType: AssetType,
  estimatedValue: number
) => {
  const rateMap: Record<AssetType, number> = {
    "Mobil Mewah": 0.018,
    "Motor Premium": 0.015,
    "Rumah Mewah": 0.006,
    "Apartemen Premium": 0.005,
    "Kapal Pesiar": 0.022,
  };

  return Math.round(estimatedValue * rateMap[assetType]);
};

const assetSeeds: AssetSeed[] = [
  {
    id: "AST-001",
    assetName: "Toyota Land Cruiser GR-S",
    assetType: "Mobil Mewah",
    documentType: "BPKB",
    ownerName: "Pradana Wijaya",
    ownerId: "3174120901880001",
    jurisdiction: "DKI Jakarta",
    registryOffice: "Samsat Jakarta Selatan",
    estimatedValue: 2450000000,
    yearlyTaxEstimate: estimateLuxuryAssetTax("Mobil Mewah", 2450000000),
    luxuryLabel: "Mewah",
    status: "On-chain",
  },
  {
    id: "AST-002",
    assetName: "Porsche 911 Carrera S",
    assetType: "Mobil Mewah",
    documentType: "BPKB",
    ownerName: "Anindya Kurnia",
    ownerId: "3275011102840009",
    jurisdiction: "Jawa Barat",
    registryOffice: "Samsat Kota Bandung",
    estimatedValue: 3950000000,
    yearlyTaxEstimate: estimateLuxuryAssetTax("Mobil Mewah", 3950000000),
    luxuryLabel: "Mewah",
    status: "Perlu Revalidasi",
  },
  {
    id: "AST-003",
    assetName: "Rumah Pantai Indah Kapuk Blok D-8",
    assetType: "Rumah Mewah",
    documentType: "Sertifikat Hak Milik",
    ownerName: "Vania Suryanto",
    ownerId: "3171065203910007",
    jurisdiction: "DKI Jakarta",
    registryOffice: "BPN Jakarta Utara",
    estimatedValue: 12800000000,
    yearlyTaxEstimate: estimateLuxuryAssetTax("Rumah Mewah", 12800000000),
    luxuryLabel: "Sangat Mewah",
    status: "On-chain",
  },
  {
    id: "AST-004",
    assetName: "Apartemen Premium Sudirman Residence",
    assetType: "Apartemen Premium",
    documentType: "Sertifikat Hak Guna Bangunan",
    ownerName: "Rizal Mahendra",
    ownerId: "3173051702860012",
    jurisdiction: "DKI Jakarta",
    registryOffice: "BPN Jakarta Pusat",
    estimatedValue: 6700000000,
    yearlyTaxEstimate: estimateLuxuryAssetTax("Apartemen Premium", 6700000000),
    luxuryLabel: "Mewah",
    status: "Dalam Mutasi",
  },
  {
    id: "AST-005",
    assetName: "Azimut 60 Flybridge",
    assetType: "Kapal Pesiar",
    documentType: "Surat Registrasi Kapal",
    ownerName: "Hendra Prakoso",
    ownerId: "3578102101790004",
    jurisdiction: "Bali",
    registryOffice: "Syahbandar Benoa",
    estimatedValue: 22300000000,
    yearlyTaxEstimate: estimateLuxuryAssetTax("Kapal Pesiar", 22300000000),
    luxuryLabel: "Sangat Mewah",
    status: "On-chain",
  },
];

const ledgerSeeds: LedgerSeed[] = [
  {
    assetId: "AST-001",
    timestamp: "2026-02-02 08:45",
    action: "Penerbitan BPKB digital",
    actor: "Samsat Jakarta Selatan",
    validator: "Node Pemprov DKI",
    blockNote: "BPKB kendaraan mewah ditokenisasi sebagai referensi pajak tahunan.",
  },
  {
    assetId: "AST-001",
    timestamp: "2026-03-05 09:20",
    action: "Validasi pajak tahunan",
    actor: "Petugas Samsat",
    validator: "Node Bapenda DKI",
    blockNote: "Pembayaran PKB tervalidasi dan hash dokumen diperbarui.",
  },
  {
    assetId: "AST-002",
    timestamp: "2026-02-11 11:05",
    action: "Penerbitan BPKB digital",
    actor: "Samsat Kota Bandung",
    validator: "Node Bapenda Jabar",
    blockNote: "Registrasi mobil premium on-chain untuk kebutuhan monitoring kepemilikan.",
  },
  {
    assetId: "AST-002",
    timestamp: "2026-03-08 15:10",
    action: "Permintaan revalidasi dokumen",
    actor: "Auditor Kanwil",
    validator: "Node Pengawas",
    blockNote: "Terjadi perubahan nilai objek, menunggu verifikasi ulang appraisal.",
  },
  {
    assetId: "AST-003",
    timestamp: "2026-01-18 13:00",
    action: "Tokenisasi sertifikat rumah",
    actor: "BPN Jakarta Utara",
    validator: "Node ATR/BPN",
    blockNote: "Sertifikat hak milik rumah mewah ditandatangani secara digital.",
  },
  {
    assetId: "AST-003",
    timestamp: "2026-03-02 10:15",
    action: "Sinkronisasi basis pajak aset",
    actor: "Bapenda DKI",
    validator: "Node Pemda",
    blockNote: "Nilai objek pajak dan hash sertifikat diselaraskan ke dashboard daerah.",
  },
  {
    assetId: "AST-004",
    timestamp: "2026-02-23 16:25",
    action: "Tokenisasi HGB apartemen",
    actor: "BPN Jakarta Pusat",
    validator: "Node ATR/BPN",
    blockNote: "Hak bangunan apartemen premium dicatat untuk mutasi kepemilikan.",
  },
  {
    assetId: "AST-004",
    timestamp: "2026-03-09 14:42",
    action: "Pencatatan mutasi kepemilikan",
    actor: "Notaris rekanan",
    validator: "Node Pengawas Pemda",
    blockNote: "Mutasi masih berjalan dan menunggu persetujuan final validator.",
  },
  {
    assetId: "AST-005",
    timestamp: "2026-02-28 09:55",
    action: "Registrasi kapal pesiar",
    actor: "Syahbandar Benoa",
    validator: "Node Pemprov Bali",
    blockNote: "Aset kapal pesiar dicatat untuk keperluan pajak kepemilikan dan mooring.",
  },
];

const createBlockHash = (
  blockNumber: number,
  previousHash: string,
  seed: LedgerSeed
) =>
  createLedgerHash(
    [
      blockNumber,
      previousHash,
      seed.assetId,
      seed.timestamp,
      seed.action,
      seed.actor,
      seed.validator,
      seed.blockNote,
    ].join("|")
  );

export const blockchainLedger: BlockchainLedgerBlock[] = ledgerSeeds.reduce<
  BlockchainLedgerBlock[]
>((accumulator, seed, index) => {
  const blockNumber = index + 1;
  const previousHash =
    accumulator[accumulator.length - 1]?.hash ?? GENESIS_HASH;
  const hash = createBlockHash(blockNumber, previousHash, seed);

  accumulator.push({
    id: `BLK-${String(blockNumber).padStart(4, "0")}`,
    blockNumber,
    previousHash,
    hash,
    ...seed,
  });

  return accumulator;
}, []);

export const luxuryAssetRegistry: BlockchainAssetRecord[] = assetSeeds.map(
  (asset) => {
    const relatedBlocks = blockchainLedger.filter(
      (block) => block.assetId === asset.id
    );
    const latestBlock = relatedBlocks[relatedBlocks.length - 1];

    return {
      ...asset,
      documentHash: createLedgerHash(
        [
          asset.id,
          asset.assetName,
          asset.documentType,
          asset.ownerId,
          asset.estimatedValue,
          asset.registryOffice,
        ].join("|")
      ),
      currentBlock: latestBlock?.blockNumber ?? 0,
      lastAction: latestBlock?.action ?? "Belum ada aksi ledger",
      lastUpdated: latestBlock?.timestamp ?? "Belum tersedia",
    };
  }
);

export const verifyLedgerBlocks = (blocks: BlockchainLedgerBlock[]) => {
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const previousHash = index === 0 ? GENESIS_HASH : blocks[index - 1].hash;
    const expectedHash = createBlockHash(block.blockNumber, previousHash, {
      assetId: block.assetId,
      timestamp: block.timestamp,
      action: block.action,
      actor: block.actor,
      validator: block.validator,
      blockNote: block.blockNote,
    });

    if (block.previousHash !== previousHash || block.hash !== expectedHash) {
      return {
        valid: false,
        brokenBlockId: block.id,
      };
    }
  }

  return {
    valid: true,
    brokenBlockId: null,
  };
};

export const appendLedgerBlock = (
  blocks: BlockchainLedgerBlock[],
  payload: LedgerSeed
) => {
  const previousBlock = blocks[blocks.length - 1];
  const blockNumber = previousBlock ? previousBlock.blockNumber + 1 : 1;
  const previousHash = previousBlock?.hash ?? GENESIS_HASH;

  return {
    id: `BLK-${String(blockNumber).padStart(4, "0")}`,
    blockNumber,
    previousHash,
    hash: createBlockHash(blockNumber, previousHash, payload),
    ...payload,
  };
};

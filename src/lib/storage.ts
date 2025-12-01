type Farmer = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  preferredLang?: "en" | "bn";
  createdAt: string;
  badges?: string[];
};

const FARMERS_KEY = "hg_farmers_v1";

export function getFarmers(): Farmer[] {
  try {
    const raw = localStorage.getItem(FARMERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Farmer[];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export function saveFarmer(f: Farmer) {
  const list = getFarmers();
  list.push(f);
  localStorage.setItem(FARMERS_KEY, JSON.stringify(list));
}

export function exportFarmersJSON(list?: Farmer[]) {
  const data = list ?? getFarmers();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "farmers.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function exportFarmersCSV(list?: Farmer[]) {
  const data = list ?? getFarmers();
  if (!data.length) return;
  const keys = ["id", "name", "email", "phone", "preferredLang", "createdAt", "badges"];
  const rows = [keys.join(",")];
  for (const r of data) {
    const vals = keys.map(k => {
      // @ts-ignore
      const v = r[k];
      if (Array.isArray(v)) return `"${(v as any).join(";")}"`;
      return `"${String(v ?? "")}"`;
    });
    rows.push(vals.join(","));
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "farmers.csv";
  a.click();
  URL.revokeObjectURL(url);
}

// --- BATCHES ---
type Batch = {
  id: string;
  farmerId?: string;
  cropType: string;
  estimatedWeightKg?: number;
  harvestDate?: string;
  division?: string;
  district?: string;
  storageType?: string;
  createdAt: string;
  status?: "active" | "completed" | "lost";
  notes?: string;
};

const BATCHES_KEY = "hg_batches_v1";

export function getBatches(): Batch[] {
  try {
    const raw = localStorage.getItem(BATCHES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Batch[];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export function saveBatch(b: Batch) {
  const list = getBatches();
  list.push(b);
  localStorage.setItem(BATCHES_KEY, JSON.stringify(list));
}

export function getBatchesByFarmer(farmerId?: string) {
  const all = getBatches();
  if (!farmerId) return all;
  return all.filter(b => b.farmerId === farmerId);
}

export function exportBatchesJSON(list?: Batch[]) {
  const data = list ?? getBatches();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "batches.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function exportBatchesCSV(list?: Batch[]) {
  const data = list ?? getBatches();
  if (!data.length) return;
  const keys = ["id", "farmerId", "cropType", "estimatedWeightKg", "harvestDate", "division", "district", "storageType", "createdAt", "status", "notes"];
  const rows = [keys.join(",")];
  for (const r of data) {
    const vals = keys.map(k => {
      // @ts-ignore
      const v = r[k];
      if (Array.isArray(v)) return `"${(v as any).join(";")}"`;
      return `"${String(v ?? "")}"`;
    });
    rows.push(vals.join(","));
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "batches.csv";
  a.click();
  URL.revokeObjectURL(url);
}

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  FirestoreError,
  QuerySnapshot,
  DocumentData,
  limit,
} from "firebase/firestore";
import { db } from './firebase';

export type Farmer = {
  id: string;
  uid: string; // Firebase Auth UID
  name: string;
  email?: string;
  phone?: string;
  preferredLang?: "en" | "bn";
  createdAt: string;
  badges?: string[];
};

export type Batch = {
  id: string;
  uid: string; // Firebase Auth UID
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

// --- FARMERS ---
export async function saveFarmer(farmer: Omit<Farmer, 'id'>) {
  try {
    const docRef = await addDoc(collection(db, 'farmers'), {
      ...farmer,
      createdAt: farmer.createdAt || new Date().toISOString(),
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    return { id: null, error: error.message };
  }
}

export function listenToFarmers(
  uid: string,
  onData: (farmers: Farmer[]) => void,
  onError?: (message: string) => void
) {
  const farmersRef = collection(db, "farmers");
  const farmersQuery = query(farmersRef, where("uid", "==", uid));
  return onSnapshot(
    farmersQuery,
    (snapshot) => {
      const farmers = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<Farmer, "id">) }))
        .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
      onData(farmers);
    },
    (error: FirestoreError) => {
      console.error("listenToFarmers error", error);
      onError?.(error.message);
    }
  );
}

export async function ensurePrimaryFarmerProfile(params: {
  uid: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  preferredLang?: "en" | "bn";
}) {
  try {
    const farmersRef = collection(db, "farmers");
    const existing = await getDocs(query(farmersRef, where("uid", "==", params.uid), limit(1)));

    if (!existing.empty) {
      return {
        id: existing.docs[0].id,
        created: false,
        error: null,
      };
    }

    const docRef = doc(db, "farmers", params.uid);
    const payload: Omit<Farmer, "id"> = {
      uid: params.uid,
      name: params.name?.trim() || params.email?.trim() || "Farmer",
      email: params.email ?? undefined,
      phone: params.phone ?? undefined,
      preferredLang: params.preferredLang ?? "bn",
      createdAt: new Date().toISOString(),
      badges: ["Registered"],
    };

    await setDoc(docRef, payload, { merge: true });

    return {
      id: docRef.id,
      created: true,
      error: null,
    };
  } catch (error: any) {
    console.error("ensurePrimaryFarmerProfile error", error);
    return {
      id: null,
      created: false,
      error: error.message,
    };
  }
}

export async function getFarmers(uid?: string) {
  try {
    const farmersRef = collection(db, 'farmers');
    const q = uid ? query(farmersRef, where('uid', '==', uid)) : farmersRef;
    const snapshot = await getDocs(q);
    const farmers: Farmer[] = [];
    snapshot.forEach((doc) => {
      farmers.push({ id: doc.id, ...doc.data() } as Farmer);
    });
    return { farmers, error: null };
  } catch (error: any) {
    return { farmers: [], error: error.message };
  }
}

export async function updateFarmer(id: string, data: Partial<Farmer>) {
  try {
    const docRef = doc(db, 'farmers', id);
    await updateDoc(docRef, data);
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

// --- BATCHES ---
export async function saveBatch(batch: Omit<Batch, 'id'>) {
  try {
    const docRef = await addDoc(collection(db, 'batches'), {
      ...batch,
      createdAt: batch.createdAt || new Date().toISOString(),
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    return { id: null, error: error.message };
  }
}

export function listenToBatches(
  uid: string,
  onData: (batches: Batch[]) => void,
  onError?: (message: string) => void
) {
  const batchesRef = collection(db, "batches");
  const batchesQuery = query(batchesRef, where("uid", "==", uid));
  return onSnapshot(
    batchesQuery,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const batches = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<Batch, "id">) }))
        .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
      onData(batches);
    },
    (error: FirestoreError) => {
      console.error("listenToBatches error", error);
      onError?.(error.message);
    }
  );
}

export async function getBatches(uid?: string) {
  try {
    const batchesRef = collection(db, 'batches');
    const q = uid 
      ? query(batchesRef, where('uid', '==', uid))
      : batchesRef;
    const snapshot = await getDocs(q);
    const batches: Batch[] = [];
    snapshot.forEach((doc) => {
      batches.push({ id: doc.id, ...doc.data() } as Batch);
    });
    batches.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
    return { batches, error: null };
  } catch (error: any) {
    return { batches: [], error: error.message };
  }
}

export async function getBatchesByFarmer(farmerId: string, uid?: string) {
  try {
    const batchesRef = collection(db, 'batches');
    let q;
    if (uid) {
      q = query(batchesRef, where('farmerId', '==', farmerId), where('uid', '==', uid));
    } else {
      q = query(batchesRef, where('farmerId', '==', farmerId));
    }
    const snapshot = await getDocs(q);
    const batches: Batch[] = [];
    snapshot.forEach((doc) => {
      batches.push({ id: doc.id, ...doc.data() } as Batch);
    });
    return { batches, error: null };
  } catch (error: any) {
    return { batches: [], error: error.message };
  }
}

export function listenToBatchesByFarmer(
  farmerId: string,
  uid: string | undefined,
  onData: (batches: Batch[]) => void,
  onError?: (message: string) => void
) {
  const batchesRef = collection(db, "batches");
  const batchesQuery = uid
    ? query(batchesRef, where("uid", "==", uid))
    : batchesRef;

  return onSnapshot(
    batchesQuery,
    (snapshot) => {
      const batches = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<Batch, "id">) }))
        .filter((batch) => {
          if (batch.farmerId === farmerId) return true;
          if (!uid) return batch.farmerId === farmerId;
          // Backward compatibility: include batches saved without farmer linkage (farmerId === uid or missing)
          return batch.uid === uid && (!batch.farmerId || batch.farmerId === uid);
        })
        .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
      onData(batches);
    },
    (error: FirestoreError) => {
      console.error("listenToBatchesByFarmer error", error);
      onError?.(error.message);
    }
  );
}

export async function updateBatch(id: string, data: Partial<Batch>) {
  try {
    const docRef = doc(db, 'batches', id);
    await updateDoc(docRef, data);
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteBatch(id: string) {
  try {
    await deleteDoc(doc(db, 'batches', id));
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

// --- EXPORT FUNCTIONS (keep for compatibility) ---
export function exportFarmersJSON(farmers: Farmer[]) {
  const blob = new Blob([JSON.stringify(farmers, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "farmers.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function exportFarmersCSV(farmers: Farmer[]) {
  if (!farmers.length) return;
  const keys = ["id", "uid", "name", "email", "phone", "preferredLang", "createdAt", "badges"];
  const rows = [keys.join(",")];
  for (const r of farmers) {
    const vals = keys.map(k => {
      const v = r[k as keyof Farmer];
      if (Array.isArray(v)) return `"${v.join(";")}"`;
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

export function exportBatchesJSON(batches: Batch[]) {
  const blob = new Blob([JSON.stringify(batches, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "batches.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function exportBatchesCSV(batches: Batch[]) {
  if (!batches.length) return;
  const keys = ["id", "uid", "farmerId", "cropType", "estimatedWeightKg", "harvestDate", "division", "district", "storageType", "createdAt", "status", "notes"];
  const rows = [keys.join(",")];
  for (const r of batches) {
    const vals = keys.map(k => {
      const v = r[k as keyof Batch];
      if (Array.isArray(v)) return `"${v.join(";")}"`;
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

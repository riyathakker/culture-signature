import { create } from "zustand";
import { optimisticUpdate } from "@/lib/optimistic";
import { DamageReportInput, DamageReportService } from "@/services/damageReport";
import { AdminDamageReport, DamageReportStatus, DamageReportSummary } from "@/types";

const CACHE_TTL_MS = 5 * 60 * 1000;

interface DamageReportState {
  myReports: DamageReportSummary[];
  lastFetchedMine: number | null;
  fetchMyReports: (force?: boolean) => Promise<void>;
  submitReport: (data: DamageReportInput) => Promise<void>;

  reports: AdminDamageReport[];
  isLoading: boolean;
  lastFetched: number | null;
  fetchReports: (force?: boolean) => Promise<void>;
  updateReport: (id: string, status: DamageReportStatus) => Promise<void>;
}

const isFresh = (time: number | null) => !!time && Date.now() - time < CACHE_TTL_MS;

export const useDamageReportStore = create<DamageReportState>((set, get) => ({
  myReports: [],
  lastFetchedMine: null,
  fetchMyReports: async (force = false) => {
    if (!force && isFresh(get().lastFetchedMine)) return;
    try {
      set({ myReports: await DamageReportService.getMine(), lastFetchedMine: Date.now() });
    } catch (error) {
      console.error("Failed to fetch damage reports", error);
    }
  },
  submitReport: async (data) => {
    await DamageReportService.submit(data);
    await get().fetchMyReports(true);
  },

  reports: [],
  isLoading: false,
  lastFetched: null,
  fetchReports: async (force = false) => {
    if (!force && isFresh(get().lastFetched)) return;
    set({ isLoading: true });
    try {
      set({ reports: await DamageReportService.getAll(), lastFetched: Date.now() });
    } finally {
      set({ isLoading: false });
    }
  },
  updateReport: async (id, status) => {
    await optimisticUpdate<Pick<AdminDamageReport, "status" | "images">>(`damage-report:${id}`, {
      read: () => get().reports.find((r) => r.id === id),
      write: ({ status, images }) =>
        set((state) => ({ reports: state.reports.map((r) => (r.id === id ? { ...r, status, images } : r)) })),
      change: (report) => ({ ...report, status }),
      send: () => DamageReportService.update(id, { status }),
    });
  },
}));

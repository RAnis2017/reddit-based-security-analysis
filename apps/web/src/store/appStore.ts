import { create } from "zustand";

type AppState = {
  minConfidence: number;
  region: string;
  selectedCaseId: string | null;
  setMinConfidence: (value: number) => void;
  setRegion: (region: string) => void;
  setSelectedCaseId: (caseId: string | null) => void;
};

export const useAppStore = create<AppState>((set) => ({
  minConfidence: 40,
  region: "UAE",
  selectedCaseId: null,
  setMinConfidence: (minConfidence) => set({ minConfidence }),
  setRegion: (region) => set({ region }),
  setSelectedCaseId: (selectedCaseId) => set({ selectedCaseId })
}));

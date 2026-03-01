import { create } from "zustand";

type AppState = {
  region: string;
  setRegion: (region: string) => void;
};

export const useAppStore = create<AppState>((set) => ({
  region: "UAE",
  setRegion: (region) => set({ region })
}));

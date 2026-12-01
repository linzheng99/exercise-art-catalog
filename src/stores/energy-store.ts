import { create } from "zustand";
import { persist } from "zustand/middleware";

const initialInputs = { weight: "70", duration: "30" };
export type EnergyInput = keyof typeof initialInputs;
export const minEnergyInput = 0.1;

type EnergyState = typeof initialInputs & {
  setInput: (field: EnergyInput, value: string) => void;
};

export function isValidEnergyInput(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const number = Number(value);
  return Number.isFinite(number) && number >= minEnergyInput;
}

export const useEnergyStore = create<EnergyState>()(persist(
  (set) => ({
    ...initialInputs,
    setInput: (field, value) => {
      if (isValidEnergyInput(value)) set((state) => ({ ...state, [field]: value }));
    },
  }),
  {
    name: "exercise-art.energy-inputs",
    partialize: ({ weight, duration }) => ({ weight, duration }),
    merge: (stored, current) => {
      const saved = stored as Partial<typeof initialInputs> | undefined;
      return {
        ...current,
        weight: isValidEnergyInput(saved?.weight) ? saved.weight : current.weight,
        duration: isValidEnergyInput(saved?.duration) ? saved.duration : current.duration,
      };
    },
  },
));

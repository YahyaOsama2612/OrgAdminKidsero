import { create } from "zustand";
import { persist } from "zustand/middleware";

// Contract 0.9: bilingual data. The toggle switches the page direction and
// shows the Arabic value of a field when it exists (falls back to English).
const useLangStore = create(
  persist(
    (set) => ({
      lang: "en",
      setLang: (lang) => set({ lang }),
      toggleLang: () => set((s) => ({ lang: s.lang === "en" ? "ar" : "en" })),
    }),
    { name: "lang-storage" },
  ),
);

export const pickValue = (lang, obj, key) =>
  (lang === "ar" && obj?.[`${key}Ar`]) || obj?.[key] || "";

// const pick = usePick();  pick(row, "name") -> row.nameAr in Arabic mode
export const usePick = () => {
  const lang = useLangStore((s) => s.lang);
  return (obj, key) => pickValue(lang, obj, key);
};

export default useLangStore;

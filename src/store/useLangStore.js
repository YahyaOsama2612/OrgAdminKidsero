import { create } from "zustand";
import { persist } from "zustand/middleware";
import { translate } from "@/lib/i18n";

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

export const pickValue = (lang, obj, key) => {
  if (obj == null) return "";
  if (typeof obj !== "object") return String(obj);

  const normalizedKey = (value) =>
    String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  if (lang === "ar") {
    const target = `${normalizedKey(key)}ar`;
    const arabicEntry = Object.entries(obj).find(
      ([field]) => normalizedKey(field) === target,
    );
    if (arabicEntry?.[1] != null && arabicEntry[1] !== "") {
      return arabicEntry[1];
    }
  }

  if (obj[key] != null && obj[key] !== "") return obj[key];

  const target = normalizedKey(key);
  const fallbackEntry = Object.entries(obj).find(
    ([field]) => normalizedKey(field) === target,
  );
  return fallbackEntry?.[1] != null ? fallbackEntry[1] : "";
};

// const pick = usePick();  pick(row, "name") -> row.nameAr in Arabic mode
export const usePick = () => {
  const lang = useLangStore((s) => s.lang);
  return (obj, key) => pickValue(lang, obj, key);
};

// const t = useT();  t("Students") -> "الطلاب" in Arabic mode
export const useT = () => {
  const lang = useLangStore((s) => s.lang);
  return (key, vars) => translate(lang, key, vars);
};

export default useLangStore;

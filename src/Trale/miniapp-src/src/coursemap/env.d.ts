// Переменные сборки, которые читает карта курса. VITE_COURSE_LAB=1 — сборка локального стенда со служебной панелью.
interface ImportMetaEnv { readonly VITE_COURSE_LAB?: string }
interface ImportMeta { readonly env: ImportMetaEnv }

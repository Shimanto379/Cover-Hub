export const en = {
  brand: "Cover Hub",
  tagline: "Professional A4 cover pages in English & Bengali",
  nav: {
    home: "Home",
    templates: "Templates",
    editor: "Editor",
    dashboard: "Dashboard",
    help: "Help",
    login: "Sign in",
    logout: "Sign out",
    admin: "Admin",
  },
  home: {
    heroTitle: "Create print-ready A4 cover pages in under 2 minutes",
    heroSubtitle:
      "Built for students, researchers, and professionals in Bangladesh. Customize every detail in English or Bengali and export sharp, selectable PDFs — no account required.",
    startFree: "Create a Cover Page",
    browseTemplates: "Browse Templates",
    guestNotice:
      "No sign-up needed. Guest designs are saved locally in your browser; clearing browser data will remove them.",
    features: {
      bilingualTitle: "English & Bengali",
      bilingualDesc:
        "Self-hosted Noto Sans Bengali, Noto Serif Bengali, Hind Siliguri, Inter, and Times-style serif fonts with optional Bengali digits and dates.",
      pdfTitle: "True A4 Vector PDF",
      pdfDesc:
        "Exact 210 × 297 mm layout with crisp text, embedded fonts, and zero blurry screenshots.",
      customTitle: "Adaptable to Any Institution",
      customDesc:
        "Upload your own logo, reorder or rename any field, adjust borders and margins, or pick an ink-saving black-and-white layout.",
    },
  },
  common: {
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    reset: "Reset",
    duplicate: "Duplicate",
    exportPdf: "Export PDF",
    print: "Print",
    privacy: "Privacy",
    terms: "Terms",
  },
} as const;

type Widen<T> = T extends string ? string : { readonly [K in keyof T]: Widen<T[K]> };
export type Dictionary = Widen<typeof en>;

import type {
  CoverData,
  DocumentType,
  TemplateBlock,
  TemplateLayout,
} from "@/lib/schemas/cover";
import { DOCUMENT_TYPE_CONFIGS } from "./doc-types";

export type TemplateCategoryStyle =
  | "Classic"
  | "Modern"
  | "Minimal"
  | "Academic"
  | "Formal"
  | "Professional"
  | "Creative";

export interface TemplatePreset {
  id: string;
  docType: DocumentType;
  category: TemplateCategoryStyle;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  isBw: boolean;
  isFeatured?: boolean;
  isPremium: false;
  layout: TemplateLayout;
}

function makeBlocks(
  docType: DocumentType,
  variant: "classic" | "modern" | "minimal" | "bw" | "formal"
): TemplateBlock[] {
  const isCentered = variant === "classic" || variant === "formal" || variant === "bw";
  const align = isCentered ? "center" : "left";

  if (docType === "cover_letter") {
    return [
      { id: "inst", type: "institution", visible: true, bindings: ["studentName", "applicantContact"], style: { align: "left", fontSizePt: 18, fontWeight: 700, marginBottomMm: 4 } },
      { id: "date", type: "date_block", visible: true, bindings: ["submissionDate"], style: { align: "left", marginBottomMm: 6 } },
      { id: "to", type: "two_column_parties", visible: true, bindings: ["employer"], style: { align: "left", marginBottomMm: 6 } },
      { id: "title", type: "title_block", visible: true, bindings: ["topic"], style: { align: "left", fontSizePt: 13, fontWeight: 700, marginBottomMm: 5 } },
      { id: "body", type: "body_text", visible: true, bindings: ["bodyText"], style: { align: "left", fontSizePt: 11, lineHeight: 1.6 } },
      { id: "custom", type: "custom_fields", visible: true, bindings: [], style: { marginTopMm: 6 } },
    ];
  }

  if (docType === "application") {
    return [
      { id: "logo", type: "logo", visible: true, bindings: [], style: { marginBottomMm: 4 } },
      { id: "inst", type: "institution", visible: true, bindings: ["institution"], style: { align, fontSizePt: 17, fontWeight: 700, marginBottomMm: 4 } },
      { id: "badge", type: "document_badge", visible: true, bindings: ["docBadge"], style: { align, fontSizePt: 13, fontWeight: 700, marginBottomMm: 6 } },
      { id: "date", type: "date_block", visible: true, bindings: ["submissionDate"], style: { align: "left", marginBottomMm: 4 } },
      { id: "parties", type: "two_column_parties", visible: true, bindings: ["recipient", "studentName", "studentId"], style: { align: "left", marginBottomMm: 6 } },
      { id: "title", type: "title_block", visible: true, bindings: ["topic"], style: { align: "left", fontSizePt: 14, fontWeight: 700, marginBottomMm: 5 } },
      { id: "body", type: "body_text", visible: true, bindings: ["bodyText"], style: { align: "left", fontSizePt: 11, marginBottomMm: 5 } },
      { id: "meta", type: "metadata_table", visible: true, bindings: ["attachments"], style: { align: "left" } },
      { id: "custom", type: "custom_fields", visible: true, bindings: [], style: { marginTopMm: 5 } },
    ];
  }

  const baseBlocks: TemplateBlock[] = [
    { id: "logo", type: "logo", visible: true, bindings: [], style: { marginBottomMm: 5 } },
    {
      id: "inst",
      type: "institution",
      visible: true,
      bindings: ["institution", "faculty", "department"],
      style: { align, fontSizePt: 17, fontWeight: 700, marginBottomMm: 6 },
    },
    {
      id: "badge",
      type: "document_badge",
      visible: true,
      bindings: ["docBadge", "assignmentNumber", "experimentNumber"],
      style: { align, fontSizePt: 13, fontWeight: 700, marginBottomMm: 6 },
    },
    {
      id: "title",
      type: "title_block",
      visible: true,
      bindings: ["topic", "experimentName", "subtitle", "degree"],
      style: { align, fontSizePt: 16, fontWeight: 700, marginBottomMm: 7 },
    },
    {
      id: "course",
      type: "course_info",
      visible: true,
      bindings: ["courseTitle", "courseCode", "organization", "duration"],
      style: { align, fontSizePt: 11, marginBottomMm: 8 },
    },
    {
      id: "parties",
      type: "two_column_parties",
      visible: true,
      bindings: [
        "studentName",
        "studentId",
        "registrationNo",
        "batch",
        "section",
        "semester",
        "session",
        "labGroup",
        "groupMembers",
        "teamMembers",
        "teacherName",
        "teacherDesignation",
        "teacherDepartment",
        "industrySupervisor",
      ],
      style: { align: "left", fontSizePt: 10.5, marginBottomMm: 8 },
    },
    {
      id: "date",
      type: "date_block",
      visible: true,
      bindings: ["experimentDate", "submissionDate", "year"],
      style: { align, fontSizePt: 11, fontWeight: 600, marginTopMm: 4 },
    },
    { id: "custom", type: "custom_fields", visible: true, bindings: [], style: { marginTopMm: 5 } },
  ];

  if (variant === "modern") {
    // Reorder: badge before institution for modern executive look
    const [logo, inst, badge, ...rest] = baseBlocks;
    return [badge, logo, inst, ...rest];
  }

  return baseBlocks;
}

function buildPreset(
  id: string,
  docType: DocumentType,
  category: TemplateCategoryStyle,
  nameEn: string,
  nameBn: string,
  descriptionEn: string,
  descriptionBn: string,
  variant: "classic" | "modern" | "minimal" | "bw" | "formal",
  options: {
    primaryColor?: string;
    accentColor?: string;
    borderStyle?: "none" | "single" | "double" | "decorative";
    fontFamily?: "inter" | "tinos" | "noto_sans_bengali" | "noto_serif_bengali" | "hind_siliguri";
    logoPosition?: "top-center" | "top-left" | "top-right";
    isBw?: boolean;
    isFeatured?: boolean;
  } = {}
): TemplatePreset {
  const isBw = Boolean(options.isBw || variant === "bw");
  return {
    id,
    docType,
    category,
    nameEn,
    nameBn,
    descriptionEn,
    descriptionBn,
    isBw,
    isFeatured: options.isFeatured ?? false,
    isPremium: false,
    layout: {
      schemaVersion: 1,
      docType,
      page: { size: "A4", widthMm: 210, heightMm: 297 },
      styles: {
        marginTopMm: 18,
        marginRightMm: 18,
        marginBottomMm: 18,
        marginLeftMm: 18,
        fontFamily: options.fontFamily ?? (variant === "classic" || variant === "formal" ? "tinos" : "inter"),
        baseFontSizePt: 11,
        lineHeight: 1.45,
        primaryColor: isBw ? "#000000" : (options.primaryColor ?? "#1e3a8a"),
        accentColor: isBw ? "#000000" : (options.accentColor ?? "#2563eb"),
        textColor: isBw ? "#000000" : "#0f172a",
        borderStyle: options.borderStyle ?? (variant === "minimal" ? "none" : variant === "classic" ? "double" : "single"),
        borderColor: isBw ? "#000000" : (options.primaryColor ?? "#1e3a8a"),
        borderWidthPx: variant === "classic" ? 3 : 2,
        borderInsetMm: 8,
        logoPosition: options.logoPosition ?? (variant === "modern" ? "top-left" : "top-center"),
        logoSizeMm: 24,
        bwMode: isBw,
      },
      blocks: makeBlocks(docType, variant),
    },
  };
}

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  // Assignment (4 templates)
  buildPreset(
    "assignment-classic-academic",
    "assignment",
    "Classic",
    "Classic University Assignment",
    "ক্লাসিক বিশ্ববিদ্যালয় অ্যাসাইনমেন্ট",
    "Double-bordered centered academic layout widely used in Bangladeshi universities.",
    "বাংলাদেশের বিশ্ববিদ্যালয়গুলোতে বহুল ব্যবহৃত ডাবল-বর্ডার ও কেন্দ্রিক একাডেমিক লেআউট।",
    "classic",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "double", isFeatured: true }
  ),
  buildPreset(
    "assignment-modern-navy",
    "assignment",
    "Modern",
    "Modern Navy Executive",
    "আধুনিক নেভি এক্সিকিউটিভ",
    "Clean left-aligned header with navy accent bar and structured two-column blocks.",
    "নেভি অ্যাকসেন্ট বার ও পরিচ্ছন্ন দুই-কলাম ব্লকসহ আধুনিক লেআউট।",
    "modern",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "single", logoPosition: "top-left", isFeatured: true }
  ),
  buildPreset(
    "assignment-minimal-clean",
    "assignment",
    "Minimal",
    "Minimal Clean Academic",
    "মিনিমাল ক্লিন একাডেমিক",
    "Borderless airy layout focused on typography and clear hierarchy.",
    "বর্ডারহীন পরিচ্ছন্ন টাইপোগ্রাফি-ভিত্তিক লেআউট।",
    "minimal",
    { primaryColor: "#0f172a", accentColor: "#2563eb", borderStyle: "none" }
  ),
  buildPreset(
    "assignment-bw-inksaver",
    "assignment",
    "Academic",
    "Ink-Saving B&W Assignment",
    "কালি-সাশ্রয়ী সাদা-কালো অ্যাসাইনমেন্ট",
    "Pure black-and-white layout optimized for crisp laser and photocopy printing.",
    "লেজার প্রিন্ট ও ফটোকপির জন্য উপযোগী সম্পূর্ণ সাদা-কালো কালি-সাশ্রয়ী ডিজাইন।",
    "bw",
    { isBw: true, borderStyle: "single" }
  ),

  // Lab Report (3 templates)
  buildPreset(
    "lab-classic-engineering",
    "lab_report",
    "Academic",
    "Classic Engineering Lab Report",
    "ক্লাসিক ইঞ্জিনিয়ারিং ল্যাব রিপোর্ট",
    "Traditional lab cover with experiment details, group table, and optional index page.",
    "এক্সপেরিমেন্টের তথ্য, গ্রুপ সদস্য ও ঐচ্ছিক সূচিপত্রসহ প্রচলিত ল্যাব কভার।",
    "classic",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "double", isFeatured: true }
  ),
  buildPreset(
    "lab-modern-sessional",
    "lab_report",
    "Modern",
    "Modern Sessional Lab",
    "আধুনিক সেশনাল ল্যাব",
    "Contemporary left-aligned sessional lab cover for CSE, EEE, and science labs.",
    "সিএসই, ইইই ও বিজ্ঞান ল্যাবের জন্য আধুনিক সেশনাল কভার।",
    "modern",
    { primaryColor: "#0f766e", accentColor: "#0d9488", borderStyle: "single", logoPosition: "top-left" }
  ),
  buildPreset(
    "lab-bw-inksaver",
    "lab_report",
    "Minimal",
    "Ink-Saving B&W Lab Report",
    "কালি-সাশ্রয়ী সাদা-কালো ল্যাব রিপোর্ট",
    "High-contrast monochrome lab cover for fast campus printing.",
    "দ্রুত ক্যাম্পাস প্রিন্টিংয়ের জন্য সাদা-কালো ল্যাব রিপোর্ট কভার।",
    "bw",
    { isBw: true, borderStyle: "single" }
  ),

  // Project (3 templates)
  buildPreset(
    "project-formal-engineering",
    "project",
    "Formal",
    "Formal Project Dossier",
    "আনুষ্ঠানিক প্রজেক্ট ডসিয়ার",
    "Decorative framed cover for capstone and semester projects.",
    "ক্যাপস্টোন ও সেমিস্টার প্রজেক্টের জন্য আনুষ্ঠানিক ফ্রেমযুক্ত কভার।",
    "formal",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "decorative", isFeatured: true }
  ),
  buildPreset(
    "project-modern-tech",
    "project",
    "Modern",
    "Modern Tech Project",
    "আধুনিক টেক প্রজেক্ট",
    "Left-aligned modern layout ideal for software and hardware project reports.",
    "সফটওয়্যার ও হার্ডওয়্যার প্রজেক্ট রিপোর্টের জন্য আধুনিক লেআউট।",
    "modern",
    { primaryColor: "#1e40af", accentColor: "#3b82f6", borderStyle: "single", logoPosition: "top-left" }
  ),
  buildPreset(
    "project-bw-inksaver",
    "project",
    "Minimal",
    "Ink-Saving B&W Project",
    "কালি-সাশ্রয়ী সাদা-কালো প্রজেক্ট",
    "Clean monochrome project cover with zero heavy ink fills.",
    "কম কালিতে প্রিন্ট করার উপযোগী সাদা-কালো প্রজেক্ট কভার।",
    "bw",
    { isBw: true, borderStyle: "single" }
  ),

  // Thesis (3 templates)
  buildPreset(
    "thesis-classic-dissertation",
    "thesis",
    "Classic",
    "Classic Thesis Title Page",
    "ক্লাসিক থিসিস টাইটেল পেজ",
    "Formal serif typography with degree statement and supervisor block.",
    "ডিগ্রির বিবরণ ও সুপারভাইজার ব্লকসহ আনুষ্ঠানিক সেরিফ থিসিস পেজ।",
    "classic",
    { primaryColor: "#0f172a", accentColor: "#1e3a8a", borderStyle: "double", fontFamily: "tinos", isFeatured: true }
  ),
  buildPreset(
    "thesis-minimal-academic",
    "thesis",
    "Minimal",
    "Minimalist Research Paper",
    "মিনিমালিস্ট গবেষণা পত্র",
    "Clean borderless research title page following university dissertation norms.",
    "বিশ্ববিদ্যালয়ের গবেষণাপত্রের উপযোগী পরিচ্ছন্ন বর্ডারহীন টাইটেল পেজ।",
    "minimal",
    { primaryColor: "#0f172a", accentColor: "#1e3a8a", borderStyle: "none", fontFamily: "tinos" }
  ),
  buildPreset(
    "thesis-bw-inksaver",
    "thesis",
    "Academic",
    "Ink-Saving B&W Thesis",
    "কালি-সাশ্রয়ী সাদা-কালো থিসিস",
    "Pure black-and-white thesis cover ready for binding.",
    "বাঁধাইয়ের জন্য প্রস্তুত সাদা-কালো থিসিস কভার পেজ।",
    "bw",
    { isBw: true, borderStyle: "single", fontFamily: "tinos" }
  ),

  // Internship Report (3 templates)
  buildPreset(
    "internship-professional-navy",
    "internship_report",
    "Professional",
    "Corporate Internship Report",
    "কর্পোরেট ইন্টার্নশিপ রিপোর্ট",
    "Structured layout highlighting host organization, duration, and dual supervisors.",
    "প্রতিষ্ঠান, সময়কাল ও একাডেমিক/ইন্ডাস্ট্রি সুপারভাইজারসহ কর্পোরেট লেআউট।",
    "modern",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "single", logoPosition: "top-left", isFeatured: true }
  ),
  buildPreset(
    "internship-classic-bba",
    "internship_report",
    "Classic",
    "Classic BBA / MBA Internship",
    "ক্লাসিক বিবিএ / এমবিএ ইন্টার্নশিপ",
    "Centered formal cover tailored for business school internship submissions.",
    "বিজনেস স্কুলের ইন্টার্নশিপ রিপোর্টের জন্য কেন্দ্রিক আনুষ্ঠানিক কভার।",
    "classic",
    { primaryColor: "#1e293b", accentColor: "#2563eb", borderStyle: "double" }
  ),
  buildPreset(
    "internship-bw-inksaver",
    "internship_report",
    "Minimal",
    "Ink-Saving B&W Internship",
    "কালি-সাশ্রয়ী সাদা-কালো ইন্টার্নশিপ",
    "Monochrome internship report cover for economical printing.",
    "সাশ্রয়ী প্রিন্টিংয়ের জন্য সাদা-কালো ইন্টার্নশিপ কভার।",
    "bw",
    { isBw: true, borderStyle: "single" }
  ),

  // Application (2 templates)
  buildPreset(
    "application-formal-office",
    "application",
    "Formal",
    "Formal Institutional Application",
    "আনুষ্ঠানিক প্রাতিষ্ঠানিক আবেদন",
    "Clean official cover for university, office, and administrative submissions.",
    "বিশ্ববিদ্যালয় ও অফিসিয়াল নথিপত্র জমার জন্য আনুষ্ঠানিক আবেদন কভার।",
    "formal",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "single" }
  ),
  buildPreset(
    "application-bw-inksaver",
    "application",
    "Minimal",
    "Ink-Saving B&W Application",
    "কালি-সাশ্রয়ী সাদা-কালো আবেদন",
    "Standard black-and-white application cover page.",
    "সাধারণ সাদা-কালো আবেদনপত্র কভার পেজ।",
    "bw",
    { isBw: true, borderStyle: "none" }
  ),

  // Cover Letter (2 templates)
  buildPreset(
    "cover-letter-professional",
    "cover_letter",
    "Professional",
    "Executive Job Cover Letter",
    "এক্সিকিউটিভ চাকরির কভার লেটার",
    "Modern navy header and crisp typography for job and internship applications.",
    "চাকরি ও ইন্টার্নশিপ আবেদনের জন্য আধুনিক নেভি হেডারসহ কভার লেটার।",
    "modern",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "none", isFeatured: true }
  ),
  buildPreset(
    "cover-letter-bw-inksaver",
    "cover_letter",
    "Minimal",
    "Ink-Saving B&W Cover Letter",
    "কালি-সাশ্রয়ী সাদা-কালো কভার লেটার",
    "Traditional black-and-white business letter layout.",
    "প্রচলিত সাদা-কালো বিজনেস কভার লেটার লেআউট।",
    "bw",
    { isBw: true, borderStyle: "none", fontFamily: "tinos" }
  ),

  // Custom / General (3 templates)
  buildPreset(
    "custom-creative-seminar",
    "custom",
    "Creative",
    "Seminar & Portfolio Title Page",
    "সেমিনার ও পোর্টফোলিও টাইটেল পেজ",
    "Decorative framed title page for seminars, workshops, and portfolios.",
    "সেমিনার, ওয়ার্কশপ ও পোর্টফোলিওর জন্য ডেকোরেটিভ টাইটেল পেজ।",
    "formal",
    { primaryColor: "#1e3a8a", accentColor: "#2563eb", borderStyle: "decorative" }
  ),
  buildPreset(
    "custom-modern-manual",
    "custom",
    "Modern",
    "Modern Report / Manual Cover",
    "আধুনিক রিপোর্ট / ম্যানুয়াল কভার",
    "Versatile left-aligned cover for any training manual or general document.",
    "ট্রেনিং ম্যানুয়াল বা যেকোনো সাধারণ ডকুমেন্টের জন্য আধুনিক কভার।",
    "modern",
    { primaryColor: "#0f172a", accentColor: "#2563eb", borderStyle: "single", logoPosition: "top-left" }
  ),
  buildPreset(
    "custom-bw-inksaver",
    "custom",
    "Minimal",
    "Ink-Saving B&W General Cover",
    "কালি-সাশ্রয়ী সাদা-কালো সাধারণ কভার",
    "Clean monochrome general document title page.",
    "যেকোনো ডকুমেন্টের জন্য পরিচ্ছন্ন সাদা-কালো কভার পেজ।",
    "bw",
    { isBw: true, borderStyle: "single" }
  ),
];

export function getPresetById(id: string): TemplatePreset {
  return TEMPLATE_PRESETS.find((t) => t.id === id) ?? TEMPLATE_PRESETS[0];
}

export function getPresetsByDocType(docType: DocumentType): TemplatePreset[] {
  return TEMPLATE_PRESETS.filter((t) => t.docType === docType);
}

/**
 * Create realistic default CoverData for a document type in English or Bengali.
 */
export function createDefaultCoverData(
  docType: DocumentType,
  lang: "en" | "bn" = "en"
): CoverData {
  const cfg = DOCUMENT_TYPE_CONFIGS[docType];
  const fields: Record<string, string> = {};

  for (const field of cfg.fields) {
    if (field.type === "date") {
      fields[field.key] = "2026-12-29";
    } else if (field.key === "docBadge") {
      fields[field.key] = lang === "bn" ? field.placeholderBn : field.placeholderEn;
    } else {
      fields[field.key] =
        lang === "bn"
          ? field.placeholderBn.replace(/^যেমন:\s*/, "")
          : field.placeholderEn.replace(/^e\.g\.,\s*/, "");
    }
  }

  return {
    docLanguage: lang,
    useBengaliDigits: lang === "bn",
    logoDataUrl: "",
    fields,
    fieldLabels: {},
    hiddenFields: [],
    customFields: [],
    includeLabIndex: false,
    labIndexRows:
      docType === "lab_report"
        ? [
            {
              sl: "01",
              experimentName:
                lang === "bn"
                  ? "থেভেনিন উপপাদ্য যাচাইকরণ"
                  : "Verification of Thevenin's Theorem",
              date: "2026-12-20",
              pageNo: "01–04",
              remarks: "",
            },
          ]
        : [],
  };
}

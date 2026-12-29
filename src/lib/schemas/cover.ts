import { z } from "zod";

export const DOCUMENT_TYPES = [
  "assignment",
  "lab_report",
  "project",
  "thesis",
  "internship_report",
  "application",
  "cover_letter",
  "custom",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const FONT_FAMILIES = [
  "inter",
  "tinos",
  "noto_sans_bengali",
  "noto_serif_bengali",
  "hind_siliguri",
] as const;

export type FontFamilyKey = (typeof FONT_FAMILIES)[number];

export const BORDER_STYLES = ["none", "single", "double", "decorative"] as const;
export type BorderStyle = (typeof BORDER_STYLES)[number];

export const TEXT_ALIGNMENTS = ["left", "center", "right"] as const;
export type TextAlignment = (typeof TEXT_ALIGNMENTS)[number];

export const LOGO_POSITIONS = ["top-center", "top-left", "top-right"] as const;
export type LogoPosition = (typeof LOGO_POSITIONS)[number];

const safeHexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color")
  .default("#111827");

export const blockTypeSchema = z.enum([
  "logo",
  "institution",
  "document_badge",
  "title_block",
  "course_info",
  "metadata_table",
  "two_column_parties",
  "body_text",
  "date_block",
  "lab_index",
  "custom_fields",
]);

export type BlockType = z.infer<typeof blockTypeSchema>;

export const blockStyleOverrideSchema = z.object({
  fontFamily: z.enum(FONT_FAMILIES).optional(),
  fontSizePt: z.number().min(8).max(48).optional(),
  fontWeight: z.union([z.literal(400), z.literal(500), z.literal(600), z.literal(700)]).optional(),
  color: safeHexColor.optional(),
  lineHeight: z.number().min(1).max(2.5).optional(),
  align: z.enum(TEXT_ALIGNMENTS).optional(),
  marginTopMm: z.number().min(0).max(60).optional(),
  marginBottomMm: z.number().min(0).max(60).optional(),
});

export const templateBlockSchema = z.object({
  id: z.string().min(1).max(64),
  type: blockTypeSchema,
  visible: z.boolean().default(true),
  labelEn: z.string().max(120).optional(),
  labelBn: z.string().max(120).optional(),
  bindings: z.array(z.string().max(64)).default([]),
  style: blockStyleOverrideSchema.default({}),
});

export type TemplateBlock = z.infer<typeof templateBlockSchema>;

export const pageStyleSchema = z.object({
  marginTopMm: z.number().min(10).max(40).default(18),
  marginRightMm: z.number().min(10).max(40).default(18),
  marginBottomMm: z.number().min(10).max(40).default(18),
  marginLeftMm: z.number().min(10).max(40).default(18),
  fontFamily: z.enum(FONT_FAMILIES).default("inter"),
  baseFontSizePt: z.number().min(9).max(16).default(11),
  lineHeight: z.number().min(1.1).max(2.2).default(1.45),
  primaryColor: safeHexColor.default("#0f172a"),
  accentColor: safeHexColor.default("#1d4ed8"),
  textColor: safeHexColor.default("#111827"),
  borderStyle: z.enum(BORDER_STYLES).default("single"),
  borderColor: safeHexColor.default("#1e293b"),
  borderWidthPx: z.number().min(1).max(8).default(2),
  borderInsetMm: z.number().min(4).max(20).default(8),
  logoPosition: z.enum(LOGO_POSITIONS).default("top-center"),
  logoSizeMm: z.number().min(12).max(50).default(24),
  bwMode: z.boolean().default(false),
});

export type PageStyle = z.infer<typeof pageStyleSchema>;

export const templateLayoutSchema = z.object({
  schemaVersion: z.literal(1),
  docType: z.enum(DOCUMENT_TYPES),
  page: z.object({
    size: z.literal("A4"),
    widthMm: z.literal(210),
    heightMm: z.literal(297),
  }),
  styles: pageStyleSchema,
  blocks: z.array(templateBlockSchema).min(1).max(25),
});

export type TemplateLayout = z.infer<typeof templateLayoutSchema>;

export const customFieldEntrySchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(120),
  value: z.string().max(1000),
  visible: z.boolean().default(true),
});

export const labIndexRowSchema = z.object({
  sl: z.string().max(16),
  experimentName: z.string().max(300),
  date: z.string().max(64),
  pageNo: z.string().max(16),
  remarks: z.string().max(120).optional().default(""),
});

export const coverDataSchema = z.object({
  docLanguage: z.enum(["en", "bn"]).default("en"),
  useBengaliDigits: z.boolean().default(false),
  logoDataUrl: z
    .string()
    .max(2_800_000)
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("data:image/png;base64,") ||
        val.startsWith("data:image/jpeg;base64,") ||
        val.startsWith("data:image/webp;base64,"),
      "Logo must be a valid PNG, JPEG, or WebP data URL"
    )
    .default(""),
  fields: z.record(z.string().max(64), z.string().max(4000)).default({}),
  fieldLabels: z.record(z.string().max(64), z.string().max(120)).default({}),
  hiddenFields: z.array(z.string().max(64)).default([]),
  customFields: z.array(customFieldEntrySchema).max(30).default([]),
  includeLabIndex: z.boolean().default(false),
  labIndexRows: z.array(labIndexRowSchema).max(40).default([]),
});

export type CoverData = z.infer<typeof coverDataSchema>;

export const pdfExportRequestSchema = z.object({
  layout: templateLayoutSchema,
  data: coverDataSchema,
  fileName: z.string().min(1).max(120).default("cover-page"),
});

export type PdfExportRequest = z.infer<typeof pdfExportRequestSchema>;

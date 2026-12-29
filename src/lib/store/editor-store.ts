import { create } from "zustand";
import type {
  CoverData,
  PageStyle,
  TemplateLayout,
} from "@/lib/schemas/cover";
import {
  createDefaultCoverData,
  getPresetById,
  TEMPLATE_PRESETS,
} from "@/lib/templates/presets";

interface EditorSnapshot {
  templateId: string;
  layout: TemplateLayout;
  data: CoverData;
  title: string;
}

interface EditorState extends EditorSnapshot {
  guestLocalId: string;
  zoom: number;
  past: EditorSnapshot[];
  future: EditorSnapshot[];
  lastSavedAt: string | null;

  initFromPreset: (templateId: string, lang?: "en" | "bn") => void;
  switchTemplate: (templateId: string) => void;
  loadSnapshot: (snapshot: EditorSnapshot & { guestLocalId?: string }) => void;
  setTitle: (title: string) => void;
  setZoom: (zoom: number) => void;
  updateField: (key: string, value: string) => void;
  setFieldLabel: (key: string, label: string) => void;
  toggleFieldHidden: (key: string) => void;
  setDocLanguage: (lang: "en" | "bn") => void;
  setUseBengaliDigits: (use: boolean) => void;
  setLogoDataUrl: (url: string) => void;
  updateStyles: (partial: Partial<PageStyle>) => void;
  moveBlock: (fromIndex: number, toIndex: number) => void;
  toggleBlockVisible: (blockId: string) => void;
  addCustomField: () => void;
  updateCustomField: (
    id: string,
    patch: Partial<{ label: string; value: string; visible: boolean }>
  ) => void;
  removeCustomField: (id: string) => void;
  setIncludeLabIndex: (include: boolean) => void;
  addLabIndexRow: () => void;
  updateLabIndexRow: (
    index: number,
    patch: Partial<{
      sl: string;
      experimentName: string;
      date: string;
      pageNo: string;
      remarks: string;
    }>
  ) => void;
  removeLabIndexRow: (index: number) => void;
  autoFitPage: () => void;
  undo: () => void;
  redo: () => void;
  resetDesign: () => void;
  duplicateAsNew: () => void;
  markSaved: (iso: string) => void;
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const initialPreset = TEMPLATE_PRESETS[0];
const initialData = createDefaultCoverData(initialPreset.docType, "en");

function pushHistory(
  state: EditorState,
  next: EditorSnapshot
): Partial<EditorState> {
  const current: EditorSnapshot = {
    templateId: state.templateId,
    layout: state.layout,
    data: state.data,
    title: state.title,
  };
  const past = [...state.past, current].slice(-40);
  return {
    ...next,
    past,
    future: [],
  };
}

export const useEditorStore = create<EditorState>((set) => ({
  templateId: initialPreset.id,
  layout: structuredClone(initialPreset.layout),
  data: structuredClone(initialData),
  title: initialPreset.nameEn,
  guestLocalId: makeId(),
  zoom: 0.65,
  past: [],
  future: [],
  lastSavedAt: null,

  initFromPreset: (templateId, lang = "en") => {
    const preset = getPresetById(templateId);
    const data = createDefaultCoverData(preset.docType, lang);
    set({
      templateId: preset.id,
      layout: structuredClone(preset.layout),
      data,
      title: lang === "bn" ? preset.nameBn : preset.nameEn,
      guestLocalId: makeId(),
      past: [],
      future: [],
    });
  },

  switchTemplate: (templateId) =>
    set((state) => {
      const preset = getPresetById(templateId);
      const nextLayout = structuredClone(preset.layout);
      const nextData = {
        ...state.data,
        // Preserve all compatible user-entered field values, logo, and custom fields
      };
      return pushHistory(state, {
        templateId: preset.id,
        layout: nextLayout,
        data: nextData,
        title: state.title,
      });
    }),

  loadSnapshot: (snapshot) =>
    set({
      templateId: snapshot.templateId,
      layout: structuredClone(snapshot.layout),
      data: structuredClone(snapshot.data),
      title: snapshot.title,
      guestLocalId: snapshot.guestLocalId ?? makeId(),
      past: [],
      future: [],
    }),

  setTitle: (title) => set({ title }),
  setZoom: (zoom) => set({ zoom: Math.min(1.2, Math.max(0.3, zoom)) }),

  updateField: (key, value) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          fields: { ...state.data.fields, [key]: value },
        },
      })
    ),

  setFieldLabel: (key, label) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          fieldLabels: { ...state.data.fieldLabels, [key]: label },
        },
      })
    ),

  toggleFieldHidden: (key) =>
    set((state) => {
      const exists = state.data.hiddenFields.includes(key);
      const hiddenFields = exists
        ? state.data.hiddenFields.filter((k) => k !== key)
        : [...state.data.hiddenFields, key];
      return pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: { ...state.data, hiddenFields },
      });
    }),

  setDocLanguage: (docLanguage) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          docLanguage,
          useBengaliDigits: docLanguage === "bn",
        },
      })
    ),

  setUseBengaliDigits: (useBengaliDigits) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: { ...state.data, useBengaliDigits },
      })
    ),

  setLogoDataUrl: (logoDataUrl) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: { ...state.data, logoDataUrl },
      })
    ),

  updateStyles: (partial) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        title: state.title,
        data: state.data,
        layout: {
          ...state.layout,
          styles: { ...state.layout.styles, ...partial },
        },
      })
    ),

  moveBlock: (fromIndex, toIndex) =>
    set((state) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.layout.blocks.length ||
        toIndex >= state.layout.blocks.length
      ) {
        return {};
      }
      const blocks = [...state.layout.blocks];
      const [moved] = blocks.splice(fromIndex, 1);
      blocks.splice(toIndex, 0, moved);
      return pushHistory(state, {
        templateId: state.templateId,
        title: state.title,
        data: state.data,
        layout: { ...state.layout, blocks },
      });
    }),

  toggleBlockVisible: (blockId) =>
    set((state) => ({
      ...pushHistory(state, {
        templateId: state.templateId,
        title: state.title,
        data: state.data,
        layout: {
          ...state.layout,
          blocks: state.layout.blocks.map((b) =>
            b.id === blockId ? { ...b, visible: !b.visible } : b
          ),
        },
      }),
    })),

  addCustomField: () =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          customFields: [
            ...state.data.customFields,
            { id: makeId(), label: "Label", value: "", visible: true },
          ],
        },
      })
    ),

  updateCustomField: (id, patch) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          customFields: state.data.customFields.map((f) =>
            f.id === id ? { ...f, ...patch } : f
          ),
        },
      })
    ),

  removeCustomField: (id) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          customFields: state.data.customFields.filter((f) => f.id !== id),
        },
      })
    ),

  setIncludeLabIndex: (includeLabIndex) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: { ...state.data, includeLabIndex },
      })
    ),

  addLabIndexRow: () =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          labIndexRows: [
            ...state.data.labIndexRows,
            {
              sl: String(state.data.labIndexRows.length + 1).padStart(2, "0"),
              experimentName: "",
              date: "2026-12-29",
              pageNo: "",
              remarks: "",
            },
          ],
        },
      })
    ),

  updateLabIndexRow: (index, patch) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          labIndexRows: state.data.labIndexRows.map((r, i) =>
            i === index ? { ...r, ...patch } : r
          ),
        },
      })
    ),

  removeLabIndexRow: (index) =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        layout: state.layout,
        title: state.title,
        data: {
          ...state.data,
          labIndexRows: state.data.labIndexRows.filter((_, i) => i !== index),
        },
      })
    ),

  autoFitPage: () =>
    set((state) =>
      pushHistory(state, {
        templateId: state.templateId,
        title: state.title,
        data: state.data,
        layout: {
          ...state.layout,
          styles: {
            ...state.layout.styles,
            marginTopMm: Math.max(11, state.layout.styles.marginTopMm - 3),
            marginBottomMm: Math.max(11, state.layout.styles.marginBottomMm - 3),
            baseFontSizePt: Math.max(9.5, state.layout.styles.baseFontSizePt - 0.5),
            lineHeight: Math.max(1.25, Number((state.layout.styles.lineHeight - 0.1).toFixed(2))),
          },
        },
      })
    ),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return {};
      const previous = state.past[state.past.length - 1];
      const current: EditorSnapshot = {
        templateId: state.templateId,
        layout: state.layout,
        data: state.data,
        title: state.title,
      };
      return {
        ...previous,
        past: state.past.slice(0, -1),
        future: [current, ...state.future].slice(0, 40),
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return {};
      const [next, ...rest] = state.future;
      const current: EditorSnapshot = {
        templateId: state.templateId,
        layout: state.layout,
        data: state.data,
        title: state.title,
      };
      return {
        ...next,
        past: [...state.past, current].slice(-40),
        future: rest,
      };
    }),

  resetDesign: () =>
    set((state) => {
      const preset = getPresetById(state.templateId);
      return pushHistory(state, {
        templateId: preset.id,
        layout: structuredClone(preset.layout),
        data: createDefaultCoverData(preset.docType, state.data.docLanguage),
        title: state.title,
      });
    }),

  duplicateAsNew: () =>
    set((state) => ({
      guestLocalId: makeId(),
      title: `${state.title} (Copy)`,
    })),

  markSaved: (iso) => set({ lastSavedAt: iso }),
}));

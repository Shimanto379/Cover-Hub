import {
  deleteGuestDesign,
  listGuestDesigns,
  type GuestDesignRecord,
} from "@/lib/storage/guest-db";

export interface ImportSummary {
  attempted: number;
  imported: number;
}

/**
 * Safely import guest IndexedDB designs to the server.
 * Local copies are deleted ONLY after the server confirms the imported IDs.
 */
export async function importGuestDesignsToServer(
  uploader: (designs: GuestDesignRecord[]) => Promise<string[]>
): Promise<ImportSummary> {
  const locals = await listGuestDesigns();
  if (locals.length === 0) {
    return { attempted: 0, imported: 0 };
  }

  const confirmedIds = await uploader(locals);
  for (const id of confirmedIds) {
    await deleteGuestDesign(id);
  }

  return {
    attempted: locals.length,
    imported: confirmedIds.length,
  };
}

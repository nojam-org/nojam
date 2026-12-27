/**
 * Versioni dei documenti mostrate nell'app. Devono coincidere con quelle del backend
 * (src/config/documents.ts). I testi sono provvisori: in attesa dei testi definitivi
 * forniti dal team legale.
 */
export function currentDocumentVersions(): { terms: string; privacy: string } {
  return {
    terms: "placeholder-2026-01",
    privacy: "placeholder-2026-01",
  };
}

/**
 * Versioni correnti dei documenti da accettare (Termini di Servizio e Privacy Policy).
 * Cambiare la versione quando il documento subisce un aggiornamento sostanziale:
 * gli utenti dovranno riaccettarlo prima di usare le funzioni autenticate (AC-US004-01).
 * Le versioni sono provvisorie: i testi definitivi sono forniti dal team legale.
 */
export function currentDocumentVersions(): { terms: string; privacy: string } {
  return {
    terms: process.env.TERMS_VERSION ?? "placeholder-2026-01",
    privacy: process.env.PRIVACY_VERSION ?? "placeholder-2026-01",
  };
}

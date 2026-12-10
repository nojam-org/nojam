# US-010 - Moderazione automatica e punteggio di reputazione

**Collegamenti:** RF-011, RF-015, RF-022, RF-025; UC-011, UC-015, UC-022, UC-025
**Epica:** segnalazioni-e-community
**Story point:** 5

Come utente contributore, voglio che le mie segnalazioni vengano valutate dall'algoritmo tramite incrocio dati in modo da accrescere la mia reputazione ed erogare badge nel sistema di gamification.

**Criteri di accettazione:**
- AC-US010-01: Il sistema valuta l'affidabilità di una segnalazione incrociando dati ufficiali PA e conferme di altri utenti nell'area spazio-temporale.
- AC-US010-02: Una segnalazione priva di conferme entro il tempo limite decade automaticamente; una segnalazione smentita viene rimossa applicando una penalità al segnalatore.
- AC-US010-03: Al raggiungimento di specifiche soglie di reputazione, il sistema attribuisce automaticamente punti e badge visualizzabili nel profilo utente.
- AC-US010-04: L'utente può consultare lo storico delle proprie segnalazioni con stato di validazione, impatto sulla community e punteggio di reputazione complessivo.

**Domande aperte:**
- Formula dell'indice di affidabilità e pesi dei dati ufficiali rispetto alle conferme degli utenti.
- Tempo limite oltre il quale una segnalazione non confermata decade.
- Entità della penalità applicata al segnalatore e soglie di reputazione per i badge.

WIKIHOME v6.1 — INDEPENDENT CATEGORY DRAWS

INSTALL
1. Save a v6.0 combined diagnostic export for comparison.
2. Upload all seven runtime files to the existing GitHub Pages repository root
   in one commit (index.html, wiki_app.js, wiki_engine.js, wiki_filters.js,
   categories.json, curated_titles.json, emergency.json). README.txt is optional.
3. After GitHub Pages deploys, hard-refresh the management page:
   https://fanoiiii.github.io/wikihome/?manage=1
4. Run a 20-selection live simulation first, then export all diagnostics.
   The main homepage URL is unchanged. The old database builder is not needed.

SELECTION
- Every selection chooses the source independently: 65% live category discovery,
  30% unrestricted Wikipedia random discovery, 5% original curated titles.
  These are requested proportions; fallback substitutions are logged.
- The 156 approved category roots are equally probable at each targeted draw.
  The theme labels are informational/diagnostic only. Neither category nor
  curated-title selection uses thematic weights. Curated sampling is uniform.
- On a targeted cache miss, draw two starting categories independently, with
  replacement. Explore the selected root directly about half the time; otherwise
  attempt randomized subcategory descent within its existing depth limit (up to
  three levels). Avoid cycles and previously existing blocked-branch patterns.
  If a child path lacks pages, use a suitable ancestor within that draw.
- Screen up to eight candidates per draw in a shared metadata batch. Retain at
  most ONE passing article per draw, selected randomly; the other accepted
  candidates are diagnostic only. If no draw succeeds, retry a second candidate
  batch, then another pair of independent draws, subject to request/time limits.
  Choose one retained article, leave any spare in the source's cache. Repeated
  independent draws may land on the same category. No history-based exclusion.
- Random discovery requests 24 random articles per batch; curated samples up to
  eight titles from the existing 4,350 titles. Both use live screening.
- All sources use title and metadata screening, including hidden categories,
  minimum 3,000 wikitext bytes, stub/biography/disambiguation and sports filters.
  v6.1 patches observed sports and music leaks (Olympics, dated tennis open
  singles/doubles, pentathlon, kickboxing, discographies and musical groups).
  No popularity scoring or article ranking. Classifier retained for diagnostics.
- As before, category continuation is followed up to four pages; oversized
  listings are skipped, not sampled from an alphabetical prefix. Metadata
  continuation must complete before a candidate can pass. Requests are serialized
  roughly one per second, with a 20-request / 28-second selection budget.
  API rate limits and cooldown handling are unchanged. Emergency reserve remains
  separately labelled historical material, rechecked against current rules.

CACHE
- Maximum 120 screened articles total, partitioned into targeted 72, random 36,
  curated 12. These are upper limits, not refill targets. Refill only when a
  selected source is empty. Targeted refills normally retain at most two articles,
  so its actual buffer is usually much smaller than its capacity.
- No age expiration on screened articles. Article cache is invalidated on the
  v6.1 migration and future filter-version changes. Cached targeted articles from
  removed roots or blocked paths are dropped. No theme-specific cache matching.
- Category membership lists: up to 100 entries, refreshed on access if older
  than 90 days. Most recently accessed lists are retained. Only memberships
  expire, never the approved seed list itself. Existing unexpired v6.0 membership
  listings can be reused after upgrade. No forced prefill or background work.
- Cold targeted refills may take longer than before, and targeted cache hit rate
  may decline: the tradeoff is substantially more independent category draws.
  Measure live latency and diversity before further optimization.

MANAGEMENT AND DIAGNOSTICS
- Open an article, run live simulation (1–250 selections), stop, export.
- Simulations have an independent empty cache, checkpoint every ten selections,
  do not redirect, and do not affect normal visit history or article cache.
  They stop on cooldown or API failure leading to emergency substitution.
- Combined export includes last 300 live attempts, last three simulations,
  current cache and accessible legacy history. Existing v6.0 stored diagnostics
  are retained alongside new records; engine versions and simulation configs
  distinguish versions. Save old exports separately before new simulations
  roll them out of the retained history.
- New diagnostics include independent category draw IDs, per-draw retained
  counts, unique targeted roots, and accepted-vs-buffered candidate distinction.
  Category paths, related categories, rejection reasons, timing and fallback
  remain available. Pageviews are not collected in the live code; evaluate
  retrospectively during manual review.
- Edit categories.json only to add/remove approved roots. All 20 approved
  additions from the two v6.0 diagnostic reviews are included, supported by
  accepted-article metadata. Live category membership/availability is checked
  on demand. No automatic promotion. No new depth restriction was imposed.

TESTING
JavaScript syntax checks and deterministic mocked-API engine checks passed,
including source weights, one retained article per independent draw, category
coverage, all three sources, cache expiry/migration and observed filtering leaks.
Live Wikipedia requests and browser deployment have not been verified here.

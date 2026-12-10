WIKIHOME v6.0 — LIVE DISCOVERY

INSTALL
1. Keep your last v5 diagnostics export as a historical baseline.
2. Unzip this package. Upload index.html, wiki_app.js, wiki_engine.js,
   wiki_filters.js, categories.json, curated_titles.json and emergency.json
   into the ROOT of the existing GitHub Pages repository, replacing index.html.
   Upload all seven files in the same commit. README.txt is optional.
3. After GitHub Pages deploys, open https://fanoiiii.github.io/wikihome/?manage=1
   and hard-refresh. Run a small live simulation (e.g. 20 selections) and export.
   The ordinary homepage URL is unchanged.
4. Once verified, the obsolete v5 files can be removed: articles.json,
   build_audit.json, database_builder.html, wiki_core_v5.js, seeds_v5.json,
   and older diagnostic HTML pages. None is required by v6. Keep other repo
   files unrelated to WikiHome. Save the v5 export before deleting its audit.

NORMAL DISCOVERY
- Choose a source on every selection: 65% live category discovery, 30% live
  Wikipedia random articles, 5% curated titles. The percentages are requested
  source probabilities; failures and fallback can change the delivered mix.
- Targeted discovery chooses a theme and a manually approved seed in that theme.
  Initial seed set: 136 (95 retained from v5 and 41 new, metadata-supported
  additions). Broad or specialized roots may have a smaller traversal depth.
  On a cache miss, approximately half the category paths attempt direct sampling;
  the other half attempt randomized descent (up to three levels, within each
  seed's limit). Empty child paths may return to a sampled ancestor. Cache reuse
  means delivered depth frequencies need not be 50/50.
- Follow continuation to finish category membership lists; skip categories whose
  listing exceeds four API pages rather than sampling an alphabetic prefix.
  Skip unsuitable category branches and cycles. Try a second batch from a
  category if needed, then up to three distinct seeds within the requested theme.
- Random discovery samples the article namespace via MediaWiki's random API.
  Curated titles are sampled from 4,350 previously accepted original titles
  (v5 theme labels retained only for choosing within this 5% source).
  Both are screened using live metadata just like targeted discoveries.
- Existing v5 screening logic is unchanged (minimum 3,000 wikitext bytes,
  biography/stub/disambiguation/title/category/sports filters). Resolve aliases,
  fetch ALL category continuation pages, include hidden categories in screening,
  and keep hidden/maintenance categories out of discovery suggestions. Metadata
  requests that fail or remain incomplete are recorded as API errors, not rejections.
- Article classifier is retained as a diagnostic label; targeted selection uses
  the seed's discovery theme, not the classifier. No popularity scoring.
- Temporary cache: at most 40 screened candidates, 24-hour TTL; at most 24
  complete category lists (or oversized-list markers), seven-day TTL. Cache is
  refilled on demand before redirect, not in a background tab. No permanent
  history exclusion, cooldown on visited articles, ranking, or rejection blacklist.
- If a source fails, try other appropriate sources in the documented order and
  log substitutions. Targeted/random fallback prefers the other live source,
  not curated. API failures/rate-limit responses stop further network attempts
  during that selection; a screened cached substitute may still be used. A small
  historical emergency reserve (120 prevalidated v5 entries) is loaded only if
  normal discovery fails; its metadata is historical, not newly verified. The
  emergency source is separately counted and never part of the 65/30/5 allocation.
- API queries are serialized at roughly one per second per engine. Per-selection
  budget: 20 requests / 28 seconds, with an 8-second fetch timeout and separate
  emergency file load. 429/503/maxlag responses establish a retry cooldown. No
  tight retry loops. No pageview API calls.

MANAGEMENT
?manage=1: Open an article, run live simulation (1–250 selections), stop, export.
Start with 20 selections for a deployment check. Live simulation is intentionally
slower than v5's static in-memory simulation: it queries Wikipedia and screens
new articles, using an isolated empty cache. It checkpoints every 10 selections
and does not write real visit records or change the ordinary article cache. It
stops early on rate limiting or a live API failure resulting in emergency use.
Results include all attempts, candidates, category paths, related visible
categories, initial title filters, metadata filters, requested vs delivered sources
and themes, classifier labels, cache hits, errors, and timing. Tables persist
across reloads if storage is available. Combined export includes last 300 real
attempts and last 3 simulations in this browser, plus accessible legacy browser
logs and current cache. Earlier exported v5 build audit remains a separate
historical file; it is not downloaded/duplicated by v6.

CATEGORY REVIEW
Edit ONLY categories.json to add or remove manually approved roots. Entries have
category, theme, maxDepth (0–3), origin and metadataSupport (informational).
blockedBranches is a list of exact category names to avoid traversing. Built-in
branch avoidance also applies. Update this list based on manual diagnostic review;
new categories are recorded automatically but are NEVER auto-promoted. Weights
must remain positive and sum to 100. Change config in one commit; the cache is
invalidated automatically when its configuration signature changes.

STORAGE AND TESTING
Browser IndexedDB is optional. When unavailable, live discovery still functions;
cache and diagnostics are tab-local and will not survive navigation. Export from
management before closing a tab if persistent storage is unavailable. Old logs
are read best-effort. The diagnostics record selections/redirect attempts, not
proof of reading. No popularity data is fetched; assess separately during review.
Engine and UI logic passed automated tests with mocked API/storage/DOM responses.
Live API and full browser end-to-end testing were unavailable in the build
container. The small deployment simulation is the first real integration test.

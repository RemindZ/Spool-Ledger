<script lang="ts">
  import { untrack } from "svelte";
  import { ArrowRight, Check } from "@lucide/svelte";
  import type {
    CatalogSource,
    PrinterTarget,
    SourceApp,
    SourceKind,
  } from "../types";
  import PrinterPicker, { nozzleGuidance } from "./PrinterPicker.svelte";

  let {
    catalogId,
    sources,
    printers,
    onComplete,
  }: {
    catalogId: string;
    sources: CatalogSource[];
    printers: PrinterTarget[];
    onComplete: (selection: {
      sourceApps: Set<SourceApp>;
      sourceKinds: Set<SourceKind>;
      enabledPrinterIds: Set<string>;
      selectedNozzles: Record<string, Set<string>>;
    }) => void;
  } = $props();

  const apps = [
    ["orca_slicer", "OrcaSlicer"],
    ["bambu_studio", "Bambu Studio"],
  ] as const;
  const kinds = [
    ["factory_system", "Factory / system"],
    ["user_custom", "User / custom"],
  ] as const;

  let sourceApps = $state(
    untrack(
      () => new Set<SourceApp>(sources.map((source) => source.source_app)),
    ),
  );
  let sourceKinds = $state(
    untrack(
      () => new Set<SourceKind>(sources.map((source) => source.source_kind)),
    ),
  );
  let enabledPrinterIds = $state(new Set<string>());
  let selectedNozzles = $state<Record<string, Set<string>>>({});

  const matchingSources = $derived(
    sources.filter(
      (source) =>
        sourceApps.has(source.source_app) &&
        sourceKinds.has(source.source_kind),
    ),
  );
  const guidance = $derived.by(() => {
    if (!sources.length)
      return "Add filament profiles in your slicer and reopen Spool Ledger.";
    if (!sourceApps.size) return "Select a source app.";
    if (!sourceKinds.size) return "Select a profile type.";
    if (!matchingSources.length)
      return "No discovered profiles match this source and profile-type combination.";
    if (
      !printers.some(
        (printer) =>
          printer.kind === "official" &&
          printer.nozzles.some((nozzle) => nozzle.supported),
      )
    ) {
      return "Add an official printer with a supported nozzle in Bambu Studio and reopen Spool Ledger.";
    }
    if (!enabledPrinterIds.size) return "Select a printer to continue.";
    return nozzleGuidance(printers, enabledPrinterIds, selectedNozzles);
  });

  function countLabel(count: number): string {
    return `${count} ${count === 1 ? "profile" : "profiles"}`;
  }

  function toggleApp(app: SourceApp) {
    sourceApps = sourceApps.has(app)
      ? new Set([...sourceApps].filter((candidate) => candidate !== app))
      : new Set([...sourceApps, app]);
  }

  function toggleKind(kind: SourceKind) {
    sourceKinds = sourceKinds.has(kind)
      ? new Set([...sourceKinds].filter((candidate) => candidate !== kind))
      : new Set([...sourceKinds, kind]);
  }

  function changePrinters(
    enabled: Set<string>,
    nozzles: Record<string, Set<string>>,
  ) {
    enabledPrinterIds = enabled;
    selectedNozzles = nozzles;
  }

  function complete() {
    if (guidance) return;
    onComplete({
      sourceApps: new Set(sourceApps),
      sourceKinds: new Set(sourceKinds),
      enabledPrinterIds: new Set(enabledPrinterIds),
      selectedNozzles: Object.fromEntries(
        Object.entries(selectedNozzles).map(([printerId, nozzles]) => [
          printerId,
          new Set(nozzles),
        ]),
      ),
    });
  }
</script>

<main class="first-run-setup" aria-labelledby="first-run-title">
  <header class="first-run-hero">
    <div>
      <h1 id="first-run-title">Set your migration route</h1>
      <p>
        Choose your libraries and printers. You’ll pick individual profiles
        next.
      </p>
    </div>
    <img src="/design/spool.png" alt="" />
  </header>

  <div class="setup-sections">
    <section aria-labelledby="source-app-heading">
      <h2 id="source-app-heading">Migrate from</h2>
      <div class="setup-choice-grid">
        {#each apps as [app, name] (app)}
          {@const count = sources.filter(
            (source) => source.source_app === app,
          ).length}
          <label>
            <span
              ><strong>{name}</strong><small>{countLabel(count)}</small></span
            >
            <input
              type="checkbox"
              class="source-check"
              disabled={count === 0}
              checked={sourceApps.has(app)}
              aria-label={`${name}, ${countLabel(count)}`}
              onchange={() => toggleApp(app)}
            />
          </label>
        {/each}
      </div>
    </section>

    <section aria-labelledby="source-kind-heading">
      <h2 id="source-kind-heading">Profile types</h2>
      <div class="setup-choice-grid">
        {#each kinds as [kind, name] (kind)}
          {@const count = sources.filter(
            (source) => source.source_kind === kind,
          ).length}
          <label>
            <span
              ><strong>{name}</strong><small>{countLabel(count)}</small></span
            >
            <input
              type="checkbox"
              class="source-check"
              disabled={count === 0}
              checked={sourceKinds.has(kind)}
              aria-label={`${name}, ${countLabel(count)}`}
              onchange={() => toggleKind(kind)}
            />
          </label>
        {/each}
      </div>
    </section>

    <section
      class="printer-setup-section"
      aria-labelledby="default-printers-heading"
    >
      <header>
        <h2 id="default-printers-heading">Default printers</h2>
        <p>
          Choose the printers and nozzle sizes you use. You can change these
          later.
        </p>
      </header>
      <PrinterPicker
        {catalogId}
        {printers}
        {enabledPrinterIds}
        {selectedNozzles}
        onChange={changePrinters}
      />
    </section>
  </div>

  <footer>
    <div role="status" aria-atomic="true" id="setup-status">
      <strong
        >{matchingSources.length} matching {matchingSources.length === 1
          ? "profile"
          : "profiles"}</strong
      >
      {#if guidance}
        <span>{guidance}</span>
      {:else}
        <span class="ready"
          ><Check size={16} />
          {enabledPrinterIds.size}
          {enabledPrinterIds.size === 1 ? "printer" : "printers"} enabled</span
        >
      {/if}
    </div>
    <button
      type="button"
      class="btn btn-primary"
      disabled={!!guidance}
      aria-describedby="setup-status"
      onclick={complete}
    >
      Continue to migration <ArrowRight size={17} />
    </button>
  </footer>
</main>

<style>
  :global(html):has(.first-run-setup) {
    scroll-padding-block: 6rem 10rem;
  }

  .first-run-setup {
    width: min(64rem, 100% - 2rem);
    margin: clamp(0.75rem, 5vh - 1rem, 3rem) auto 2rem;
    font-size: 0.9375rem;
  }

  .first-run-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0 1.5rem 1rem;
  }

  .first-run-hero img {
    width: clamp(6.5rem, 16vh, 10rem);
    aspect-ratio: 1;
    flex: none;
    filter: drop-shadow(
      0 10px 8px color-mix(in srgb, var(--dark-bg) 16%, transparent)
    );
  }

  h1 {
    font-size: clamp(1.625rem, 3.2vw, 2.25rem);
    letter-spacing: -0.035em;
    margin-bottom: 0.375rem;
  }

  h2 {
    font-size: 1.125rem;
    letter-spacing: -0.015em;
  }

  p,
  small,
  footer span {
    color: var(--text-muted);
  }

  .setup-sections {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
    padding: 1.5rem;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    background: var(--surface-raised);
    box-shadow: var(--panel-shadow);
  }

  section {
    display: grid;
    align-content: start;
    gap: 0.85rem;
  }

  .printer-setup-section {
    grid-column: 1 / -1;
    border-top: 1px solid var(--hairline);
    padding-top: 1.25rem;
  }

  .printer-setup-section p {
    margin-top: 0.25rem;
    font-size: 0.875rem;
  }

  .setup-choice-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.625rem;
  }

  .setup-choice-grid label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.875rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    cursor: pointer;
  }

  .setup-choice-grid label:has(input:checked) {
    border-color: color-mix(in srgb, var(--orca) 48%, var(--line));
    background: color-mix(in oklch, var(--orca) 6%, var(--surface-raised));
  }

  .setup-choice-grid label:hover:has(input:enabled) {
    border-color: var(--orca);
  }

  .setup-choice-grid label:has(input:disabled) {
    cursor: not-allowed;
    color: var(--text-muted);
    background: var(--surface);
  }

  .setup-choice-grid span {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    position: sticky;
    bottom: 0;
    padding: 1.125rem 1.5rem;
    border-top: 1px solid var(--hairline);
    border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    background: var(--surface);
    box-shadow: var(--panel-shadow);
  }

  footer div {
    display: grid;
    gap: 0.125rem;
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }

  .ready {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    color: var(--accent-strong);
  }

  footer button {
    min-height: 2.75rem;
    padding-inline: 1.125rem;
    font-size: 0.875rem;
    flex: none;
  }

  @media (max-width: 54rem) {
    .setup-sections {
      grid-template-columns: 1fr;
    }

    .first-run-hero {
      padding-inline: 0;
    }
  }

  @media (max-width: 34rem) {
    .first-run-setup {
      width: calc(100% - 1rem);
    }

    .first-run-hero img {
      display: none;
    }

    .setup-sections,
    footer {
      padding: 1rem;
      gap: 1rem;
    }

    footer {
      align-items: stretch;
      flex-direction: column;
    }
  }

  @media (max-width: 25rem) {
    .setup-choice-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

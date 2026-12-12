<script module lang="ts">
  import type { PrinterTarget } from "../types";

  export function nozzleGuidance(
    printers: PrinterTarget[],
    enabled: Set<string>,
    nozzles: Record<string, Set<string>>,
  ): string {
    for (const id of enabled) {
      if (nozzles[id]?.size) continue;
      const printer = printers.find((item) => item.id === id);
      return printer
        ? `Choose a nozzle for ${printer.name}.`
        : "Check your enabled printers.";
    }
    return "";
  }
</script>

<script lang="ts">
  import { BadgeCheck, CircleDashed } from "@lucide/svelte";
  import PrinterArtwork from "./PrinterArtwork.svelte";

  let {
    catalogId,
    printers,
    enabledPrinterIds,
    selectedNozzles,
    onChange,
  }: {
    catalogId: string;
    printers: PrinterTarget[];
    enabledPrinterIds: Set<string>;
    selectedNozzles: Record<string, Set<string>>;
    onChange: (
      enabledPrinterIds: Set<string>,
      selectedNozzles: Record<string, Set<string>>,
    ) => void;
  } = $props();

  const officialPrinters = $derived(
    printers.filter((printer) => printer.kind === "official"),
  );

  function cloneNozzles(): Record<string, Set<string>> {
    return Object.fromEntries(
      Object.entries(selectedNozzles).map(([printerId, nozzles]) => [
        printerId,
        new Set(nozzles),
      ]),
    );
  }

  function togglePrinter(printer: PrinterTarget) {
    const willEnable = !enabledPrinterIds.has(printer.id);
    const enabled = willEnable
      ? new Set([...enabledPrinterIds, printer.id])
      : new Set([...enabledPrinterIds].filter((id) => id !== printer.id));
    const nozzles = cloneNozzles();
    if (!willEnable) {
      delete nozzles[printer.id];
    } else {
      const supported = printer.nozzles.filter((nozzle) => nozzle.supported);
      const defaultNozzle =
        supported.find((nozzle) => nozzle.diameter === "0.4") ?? supported[0];
      nozzles[printer.id] = defaultNozzle
        ? new Set([defaultNozzle.diameter])
        : new Set();
    }
    onChange(enabled, nozzles);
  }

  function toggleNozzle(printerId: string, diameter: string) {
    const nozzles = cloneNozzles();
    const current = nozzles[printerId] ?? new Set<string>();
    const selected = current.has(diameter)
      ? new Set([...current].filter((candidate) => candidate !== diameter))
      : new Set([...current, diameter]);
    nozzles[printerId] = selected;
    onChange(new Set(enabledPrinterIds), nozzles);
  }
</script>

<div class="printer-picker">
  {#each officialPrinters as printer (printer.id)}
    {@const enabled = enabledPrinterIds.has(printer.id)}
    {@const available = printer.nozzles.some((nozzle) => nozzle.supported)}
    <article class:enabled class="printer-pick-card">
      <label class="printer-choice">
        <PrinterArtwork {catalogId} {printer} />
        <span class="printer-choice-copy">
          <strong>{printer.name}</strong>
          <small><BadgeCheck size={14} /> Official {printer.code}</small>
        </span>
        <input
          type="checkbox"
          checked={enabled}
          disabled={!available && !enabled}
          aria-label={`Enable ${printer.name}`}
          onchange={() => togglePrinter(printer)}
        />
      </label>

      <fieldset disabled={!enabled}>
        <legend>
          {#if !available}
            No supported nozzles
          {:else if enabled && !selectedNozzles[printer.id]?.size}
            Choose a default nozzle
          {:else}
            Default nozzles
          {/if}
        </legend>
        <div class="picker-nozzles">
          {#each printer.nozzles as nozzle (nozzle.id)}
            <label
              class="nozzle"
              title={nozzle.supported
                ? undefined
                : "Unavailable for this printer"}
            >
              <input
                type="checkbox"
                disabled={!nozzle.supported}
                checked={selectedNozzles[printer.id]?.has(nozzle.diameter) ??
                  false}
                aria-label={`${printer.name} ${nozzle.diameter} mm nozzle`}
                onchange={() => toggleNozzle(printer.id, nozzle.diameter)}
              />
              <span>{nozzle.diameter} mm</span>
            </label>
          {/each}
        </div>
      </fieldset>
    </article>
  {:else}
    <div class="panel-empty compact">
      <CircleDashed size={26} />
      <p>No official Bambu printers were discovered.</p>
    </div>
  {/each}
</div>

<style>
  .printer-picker {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    gap: 0.875rem;
    color: var(--text);
  }

  .printer-pick-card {
    display: grid;
    align-content: start;
    gap: 0.75rem;
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    background: var(--surface);
  }

  .printer-pick-card.enabled {
    border-color: var(--accent);
    background: color-mix(in oklch, var(--accent) 5%, var(--surface-raised));
  }

  .printer-choice {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    cursor: pointer;
  }

  .printer-choice:has(input:disabled) {
    cursor: not-allowed;
  }

  .printer-choice > input {
    width: 18px;
    height: 18px;
    margin: 0;
    flex: none;
    accent-color: var(--action);
  }

  .printer-choice-copy {
    display: grid;
    gap: 0.2rem;
    flex: 1;
    min-width: 0;
    font-size: 1rem;
    overflow-wrap: anywhere;
  }

  .printer-choice-copy small {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: var(--text-muted);
  }

  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    margin-bottom: 0.4rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .picker-nozzles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(3.25rem, 1fr));
    gap: 0.375rem;
  }

  .nozzle span {
    min-height: 2.25rem;
    font-size: 0.75rem;
  }

  fieldset:disabled input:not([disabled]) + span {
    opacity: 1;
    color: var(--text-muted);
    border-color: var(--hairline);
    background: transparent;
    text-decoration: none;
  }

  .nozzle:hover input:enabled + span,
  .printer-pick-card:has(.printer-choice:hover input:enabled) {
    border-color: var(--accent-strong);
  }

  @media (prefers-reduced-motion: no-preference) {
    .printer-pick-card,
    .nozzle span {
      transition:
        border-color 150ms ease,
        background-color 150ms ease;
    }
  }
</style>

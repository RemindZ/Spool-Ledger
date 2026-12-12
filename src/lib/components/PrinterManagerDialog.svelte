<script lang="ts">
  import { tick } from "svelte";
  import type { PrinterTarget } from "../types";
  import PrinterPicker, { nozzleGuidance } from "./PrinterPicker.svelte";

  let {
    open,
    catalogId,
    printers,
    enabledPrinterIds,
    selectedNozzles,
    onSave,
    onCancel,
  }: {
    open: boolean;
    catalogId: string;
    printers: PrinterTarget[];
    enabledPrinterIds: Set<string>;
    selectedNozzles: Record<string, Set<string>>;
    onSave: (
      enabledPrinterIds: Set<string>,
      selectedNozzles: Record<string, Set<string>>,
    ) => void;
    onCancel: () => void;
  } = $props();

  const componentId = $props.id();
  const titleId = `${componentId}-title`;
  let dialog = $state<HTMLDialogElement>();
  let cancelButton = $state<HTMLButtonElement>();
  let draftEnabled = $state(new Set<string>());
  let draftNozzles = $state<Record<string, Set<string>>>({});
  let returnFocus: HTMLElement | null = null;

  const guidance = $derived(
    nozzleGuidance(printers, draftEnabled, draftNozzles),
  );

  $effect(() => {
    if (!open) return;
    draftEnabled = new Set(enabledPrinterIds);
    draftNozzles = Object.fromEntries(
      Object.entries(selectedNozzles).map(([printerId, nozzles]) => [
        printerId,
        new Set(nozzles),
      ]),
    );
    returnFocus = document.activeElement as HTMLElement | null;
    void tick().then(() => {
      if (!dialog) return;
      if (!dialog.open) dialog.showModal();
      cancelButton?.focus();
    });
  });

  function updateDraft(
    enabled: Set<string>,
    nozzles: Record<string, Set<string>>,
  ) {
    draftEnabled = enabled;
    draftNozzles = nozzles;
  }

  async function restoreFocus() {
    await tick();
    returnFocus?.focus();
    returnFocus = null;
  }

  function cancel() {
    if (dialog?.open) dialog.close();
    onCancel();
    void restoreFocus();
  }

  function save() {
    if (guidance) return;
    if (dialog?.open) dialog.close();
    onSave(new Set(draftEnabled), draftNozzles);
    void restoreFocus();
  }

  function handleCancel(event: Event) {
    event.preventDefault();
    cancel();
  }

  function handleBackdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) cancel();
  }
</script>

{#if open}
  <dialog
    bind:this={dialog}
    class="modal-dialog printer-manager-dialog"
    aria-labelledby={titleId}
    oncancel={handleCancel}
    onclick={handleBackdrop}
  >
    <div class="modal-dialog-surface">
      <header>
        <h2 id={titleId}>Manage enabled printers</h2>
        <p>
          Choose the printers and nozzle sizes to show in your workspace. New
          printers stay off until you add them.
        </p>
      </header>
      <div class="modal-dialog-content manager-content">
        <PrinterPicker
          {catalogId}
          {printers}
          enabledPrinterIds={draftEnabled}
          selectedNozzles={draftNozzles}
          onChange={updateDraft}
        />
      </div>
      <footer>
        <span role="status">
          {#if guidance}
            {guidance}
          {:else}
            {draftEnabled.size} of {printers.filter(
              (printer) => printer.kind === "official",
            ).length} enabled
          {/if}
        </span>
        <button
          bind:this={cancelButton}
          type="button"
          class="btn btn-secondary"
          onclick={cancel}>Cancel</button
        >
        <button
          type="button"
          class="btn btn-primary"
          disabled={!!guidance}
          onclick={save}>Save changes</button
        >
      </footer>
    </div>
  </dialog>
{/if}

<style>
  .printer-manager-dialog {
    width: min(62rem, calc(100vw - 2rem));
    max-height: calc(100dvh - 1rem);
  }

  .printer-manager-dialog .modal-dialog-surface {
    width: 100%;
    max-height: min(48rem, calc(100dvh - 2rem));
    grid-template-rows: auto minmax(0, 1fr) auto;
  }

  header {
    display: grid;
    gap: 0.25rem;
  }

  header h2 {
    font-size: 1.25rem;
    letter-spacing: -0.02em;
  }

  header,
  footer {
    font-size: 0.875rem;
    padding: 1.125rem 1.25rem;
  }

  footer {
    align-items: center;
  }

  header h2,
  header p {
    margin: 0;
  }

  header > p:last-child,
  footer > span {
    color: var(--text-muted);
  }

  .manager-content {
    padding: 1.25rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  footer > span {
    margin-right: auto;
    overflow-wrap: anywhere;
  }

  @media (max-width: 34rem) {
    .printer-manager-dialog {
      width: calc(100vw - 1rem);
    }

    .manager-content,
    header,
    footer {
      padding: 0.875rem;
    }

    footer > span {
      width: 100%;
    }
  }
</style>

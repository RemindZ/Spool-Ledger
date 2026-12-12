<script lang="ts">
  import {
    AlertOctagon,
    CheckCircle2,
    CircleDashed,
    MinusCircle,
  } from "@lucide/svelte";
  import type { MigrationPlan } from "../types";
  import type { OperationProgress } from "../state";
  import ModalDialog from "./ModalDialog.svelte";

  let {
    plan,
    progress,
    running,
    cancellable = false,
    onCancel = () => {},
    onVerify = () => {},
  }: {
    plan: MigrationPlan | null;
    progress: Record<string, OperationProgress>;
    running: boolean;
    cancellable?: boolean;
    onCancel?: () => void;
    onVerify?: (operationIds: string[]) => void;
  } = $props();

  let confirming = $state(false);

  const evidenceLabels = {
    created_local: "Created locally",
    loaded_by_bambu: "Loaded by Bambu",
    cloud_id_assigned: "Cloud ID assigned",
    ams_verified: "AMS verified",
  } as const;

  const operations = $derived(plan?.operations ?? []);
  const trackedOperations = $derived(
    operations.filter(
      (operation) =>
        operation.action !== "block" && operation.action !== "skip",
    ),
  );
  const trackedCount = $derived(trackedOperations.length);
  const localCount = $derived(
    trackedOperations.filter((operation) => progress[operation.id]).length,
  );
  const loadedCount = $derived(
    trackedOperations.filter((operation) =>
      ["loaded_by_bambu", "cloud_id_assigned", "ams_verified"].includes(
        progress[operation.id]?.evidence ?? "",
      ),
    ).length,
  );
  const cloudCount = $derived(
    trackedOperations.filter((operation) =>
      ["cloud_id_assigned", "ams_verified"].includes(
        progress[operation.id]?.evidence ?? "",
      ),
    ).length,
  );
  const amsCount = $derived(
    trackedOperations.filter(
      (operation) => progress[operation.id]?.evidence === "ams_verified",
    ).length,
  );
  const tiles = $derived([
    {
      name: "Created locally",
      description: "Local profile files",
      count: localCount,
      unit: "committed",
    },
    {
      name: "Loaded by Bambu",
      description: "Bambu Studio acknowledgement",
      count: loadedCount,
      unit: "acknowledged",
    },
    {
      name: "Cloud ID assigned",
      description: "Unique setting IDs from sync",
      count: cloudCount,
      unit: "IDs assigned",
    },
    {
      name: "AMS confirmed",
      description: "Your check in the AMS view",
      count: amsCount,
      unit: "operator verified",
    },
  ]);
  const pending = $derived(
    trackedOperations.filter(
      (operation) => progress[operation.id]?.evidence === "cloud_id_assigned",
    ),
  );
</script>

<section class="run-progress panel" aria-labelledby="progress-heading">
  <header class="panel-heading">
    <h2 id="progress-heading">Migration evidence</h2>
    <p>
      Each level is recorded separately. Only you can confirm AMS visibility.
    </p>
  </header>

  <ol class="evidence-grid">
    {#each tiles as tile (tile.name)}
      <li
        class="evidence-tile"
        class:reached={tile.count > 0}
        style:--fraction={trackedCount ? tile.count / trackedCount : 0}
      >
        <span class="evidence-name"
          >{tile.name}<span class="sr-only"
            >{` ${tile.count > 0 ? "reached" : "not reached"}`}</span
          ></span
        >
        {#if trackedCount}
          <small class="evidence-count"
            >{tile.count} / {trackedCount} {tile.unit}</small
          >
        {:else}
          <p>{tile.description}</p>
        {/if}
      </li>
    {/each}
  </ol>

  {#if operations.length}<div class="operation-progress-list">
      {#each operations as operation (operation.id)}
        {@const inactive =
          operation.action === "skip" || operation.action === "block"}
        {@const item = inactive ? undefined : progress[operation.id]}
        {@const status = inactive
          ? operation.action
          : item
            ? "evidence"
            : "waiting"}
        <div class="operation-progress-row" data-status={status}>
          {#if status === "evidence"}<CheckCircle2
              size={15}
            />{:else if status === "skip"}<MinusCircle
              size={15}
            />{:else if status === "block"}<AlertOctagon
              size={15}
            />{:else}<CircleDashed size={15} />{/if}
          <span
            ><strong>{operation.ams_name}</strong><small
              >{operation.printer_preset_name}</small
            ></span
          >
          <span class="evidence-label"
            >{item
              ? evidenceLabels[item.evidence]
              : status === "skip"
                ? "Skipped"
                : status === "block"
                  ? "Blocked"
                  : "Waiting"}</span
          >
          {#if item?.evidence === "cloud_id_assigned"}
            <span class="pending-label">AMS check pending</span>
          {/if}
        </div>
      {/each}
    </div>{/if}

  {#if running && cancellable}
    <footer class="panel-actions">
      <button class="btn btn-secondary" type="button" onclick={onCancel}
        >Cancel monitoring</button
      >
    </footer>
  {:else if !running && pending.length}
    <footer class="panel-actions">
      <p>Check the pending filaments in Bambu Studio’s AMS device view.</p>
      <button
        class="btn btn-primary"
        type="button"
        aria-haspopup="dialog"
        onclick={() => (confirming = true)}>Record AMS verification</button
      >
    </footer>
    <ModalDialog
      open={confirming}
      title="Can you see every filament in the AMS view?"
      confirmLabel="I checked every target"
      onClose={() => (confirming = false)}
      onConfirm={() => {
        confirming = false;
        onVerify(pending.map((operation) => operation.id));
      }}
    >
      <p>
        Confirm only if you saw each of these in Bambu Studio’s AMS device view.
        A cloud ID alone cannot confirm visibility.
      </p>
      <ul class="verification-list">
        {#each pending as operation (operation.id)}
          <li>
            <strong>{operation.ams_name}</strong>
            {operation.printer_preset_name}
          </li>
        {/each}
      </ul>
    </ModalDialog>
  {/if}
</section>

<style>
  .run-progress {
    min-width: 0;
  }
  .run-progress .panel-heading {
    padding: 18px 20px 0;
  }
  .run-progress .panel-heading h2 {
    font-size: 18px;
  }
  .run-progress .panel-heading p,
  .panel-actions p {
    font-size: 13px;
    color: var(--text-soft);
  }
  .evidence-grid {
    margin: 16px 20px 10px;
    border-radius: var(--radius);
    border-color: var(--hairline);
  }
  .evidence-tile {
    color: var(--text);
    min-height: 82px;
    padding: 14px;
    overflow-wrap: anywhere;
  }
  .evidence-tile + .evidence-tile {
    border-color: var(--hairline);
  }
  .evidence-tile.reached {
    background: color-mix(
      in oklch,
      var(--bambu-soft) 46%,
      var(--surface-raised)
    );
  }
  .evidence-tile.reached::after {
    transform: scaleX(var(--fraction));
  }
  .evidence-tile p {
    line-height: 1.4;
  }
  .evidence-count {
    font: 600 15px var(--font-body);
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }
  .operation-progress-list {
    padding: 0 20px 12px;
    max-height: max(200px, 30vh);
    overflow: auto;
  }
  .operation-progress-row {
    padding: 10px 0;
    font-size: 14px;
    border-color: var(--hairline);
    overflow-wrap: anywhere;
  }
  .operation-progress-row:last-child {
    border-bottom: none;
  }
  .operation-progress-row small,
  .pending-label {
    font-size: 12px;
  }
  .evidence-label {
    font: 600 13px var(--font-body);
  }
  .pending-label {
    color: var(--text);
    padding: 4px 8px;
  }
  .panel-actions {
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 14px 20px;
    border-top: 1px solid var(--hairline);
  }
  .panel-actions p {
    flex: 1 1 240px;
  }
  .verification-list {
    max-height: 36vh;
    padding-left: 1.4em;
    overflow: auto;
    overflow-wrap: anywhere;
  }
  .verification-list li {
    padding-block: 4px;
  }
  .verification-list strong {
    color: var(--text);
  }
  @media (min-width: 961px) and (max-width: 1140px) {
    .evidence-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .evidence-tile:nth-child(3) {
      border-left: none;
    }
    .evidence-tile:nth-child(n + 3) {
      border-top: 1px solid var(--hairline);
    }
  }
  @media (max-width: 620px) {
    .operation-progress-row {
      grid-template-columns: 18px minmax(0, 1fr);
    }
    .operation-progress-row > span {
      grid-column: 2;
      justify-self: start;
    }
  }
</style>

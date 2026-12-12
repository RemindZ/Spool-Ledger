<script lang="ts">
  import { AlertOctagon, Check, CirclePlus, MinusCircle } from "@lucide/svelte";
  import type {
    ConflictChoice,
    ConflictDecision,
    MigrationPlan,
    PlanAction,
    PlanOperation,
  } from "../types";

  let {
    plan,
    conflictDecisions = [],
    onOverride = () => {},
    onDecision = () => {},
  }: {
    plan: MigrationPlan;
    conflictDecisions?: ConflictDecision[];
    onOverride?: (
      operationId: string,
      presetName: string,
      amsName: string,
    ) => void;
    onDecision?: (operationId: string, choice: ConflictChoice | null) => void;
  } = $props();

  const id = $props.id();
  const blocked = $derived(
    plan.operations.filter((item) => item.action === "block").length,
  );
  let rows: HTMLTableSectionElement;

  function reviewBlocked() {
    const row = rows.querySelector(".blocked");
    (row?.querySelector("select") ?? row?.querySelector("input"))?.focus();
  }

  const actionLabels: Record<PlanAction, string> = {
    create: "Create",
    add_target: "Add target",
    update: "Update",
    rename: "Rename",
    replace: "Replace",
    skip: "Skip",
    block: "Blocked",
  };

  function iconFor(action: PlanAction) {
    if (action === "block") return AlertOctagon;
    if (action === "skip") return MinusCircle;
    if (action === "create" || action === "add_target") return CirclePlus;
    return Check;
  }

  function decisionFor(operation: PlanOperation) {
    return conflictDecisions.find(
      (decision) =>
        decision.source_id === operation.source_id &&
        decision.printer_id === operation.printer_id &&
        decision.nozzle === operation.nozzle,
    );
  }
</script>

<section class="plan-panel" aria-labelledby="plan-heading">
  <header class="plan-header">
    <div>
      <h2 id="plan-heading">Migration plan</h2>
      <p>
        {blocked
          ? "Resolve conflicts before you commit. You can edit names here."
          : "Check the names and targets. Edit a name to rebuild the plan."}
      </p>
    </div>
    <div class="plan-metrics">
      <span
        ><strong>{plan.operations.length}</strong>
        {plan.operations.length === 1 ? "operation" : "operations"}</span
      >
      {#if blocked}
        <button type="button" class="btn btn-secondary" onclick={reviewBlocked}>
          <AlertOctagon size={16} /> Review {blocked} blocked {blocked === 1
            ? "row"
            : "rows"}
        </button>
      {:else}
        <span class="clear"><Check size={16} /> 0 blocked</span>
      {/if}
    </div>
  </header>
  <div class="table-scroll">
    <table aria-labelledby="plan-heading">
      <thead>
        <tr>
          <th>Source</th>
          <th>Slicing preset</th>
          <th>AMS identity</th>
          <th>Target</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody bind:this={rows}>
        {#each plan.operations as operation, index (operation.id)}
          {@const ActionIcon = iconFor(operation.action)}
          {@const target = `${id}-target-${index}`}
          {@const decision = decisionFor(operation)}
          <tr class:blocked={operation.action === "block"}>
            <td><strong>{operation.source_name}</strong></td>
            <td>
              <input
                class="plan-name-input"
                aria-label={`Slicing name for ${operation.source_name}`}
                aria-describedby={target}
                title={operation.preset_name}
                value={operation.preset_name}
                onchange={(event) =>
                  onOverride(
                    operation.id,
                    event.currentTarget.value,
                    operation.ams_name,
                  )}
              />
            </td>
            <td>
              <input
                class="plan-name-input"
                aria-label={`AMS name for ${operation.source_name}`}
                aria-describedby={target}
                title={operation.ams_name}
                value={operation.ams_name}
                onchange={(event) =>
                  onOverride(
                    operation.id,
                    operation.preset_name,
                    event.currentTarget.value,
                  )}
              />
              <code>{operation.filament_id}</code>
            </td>
            <td id={target}>{operation.printer_preset_name}</td>
            <td>
              <span class="action-pill" data-action={operation.action}
                ><ActionIcon size={13} /> {actionLabels[operation.action]}</span
              >
              {#if operation.conflict}<small
                  class="conflict-copy"
                  id={`${target}-reason`}>{operation.conflict.message}</small
                >{/if}
              {#if operation.conflict || decision}
                <select
                  class="conflict-decision"
                  aria-label={`Conflict decision for ${operation.source_name}`}
                  aria-describedby={operation.conflict
                    ? `${target} ${target}-reason`
                    : target}
                  value={decision?.choice ?? ""}
                  onchange={(event) => {
                    const choice = event.currentTarget.value as
                      ConflictChoice | "";
                    onDecision(operation.id, choice || null);
                  }}
                >
                  <option value="">Review required</option>
                  <option value="update">Update existing</option>
                  <option value="skip">Skip this output</option>
                  <option value="rename">Rename via destination names</option>
                  <option value="replace">Replace existing</option>
                </select>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  .plan-panel {
    overflow: hidden;
  }
  .plan-header {
    flex-wrap: wrap;
    gap: 12px;
    padding: 20px 24px;
    border-color: var(--hairline);
  }
  h2 {
    font-size: 22px;
    letter-spacing: -0.025em;
  }
  .plan-header p {
    margin-top: 4px;
    color: var(--text-soft);
    font-size: 14px;
  }
  .plan-metrics {
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    font-family: var(--font-body);
  }
  .plan-metrics span {
    padding: 6px 11px;
    background: var(--surface-muted);
    font-size: 13px;
  }
  .plan-metrics .clear {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--bambu-ink);
    background: var(--bambu-soft);
  }
  .plan-metrics button {
    color: var(--danger);
    border-color: currentColor;
  }
  .table-scroll {
    max-height: max(280px, calc(100dvh - 360px));
    scroll-padding-top: 56px;
  }
  table {
    table-layout: fixed;
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  th,
  td {
    padding: 14px 12px;
    border-color: var(--hairline);
  }
  th {
    font-size: 13px;
    font-weight: 600;
    text-transform: none;
    letter-spacing: 0;
  }
  th:nth-child(2),
  th:nth-child(3) {
    width: 23%;
  }
  th:nth-child(4) {
    width: 15%;
  }
  th:first-child,
  td:first-child {
    padding-left: 24px;
    color: var(--text);
  }
  th:last-child,
  td:last-child {
    padding-right: 24px;
  }
  .plan-name-input,
  .conflict-decision {
    min-height: 36px;
    max-width: none;
    border-color: var(--control-border);
    border-radius: var(--radius);
    font: 13px var(--font-body);
  }
  .plan-panel td code {
    margin-top: 6px;
    font-size: 12px;
  }
  .action-pill {
    padding: 5px 9px;
    font: 600 12px var(--font-body);
  }
  .conflict-copy {
    font-size: 13px;
  }
  tr.blocked td:first-child {
    box-shadow: inset 3px 0 var(--danger);
  }
  @media (max-height: 780px) {
    .plan-header {
      padding-block: 14px;
    }
    th,
    td {
      padding-block: 8px;
    }
    .table-scroll {
      max-height: max(260px, calc(100dvh - 306px));
    }
  }
</style>

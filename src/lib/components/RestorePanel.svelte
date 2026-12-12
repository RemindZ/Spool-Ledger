<script lang="ts">
  import { AlertTriangle, ArchiveRestore, CheckCircle2 } from "@lucide/svelte";
  import ModalDialog from "./ModalDialog.svelte";
  import type {
    LocalRunResult,
    RestorePreview,
    RollbackOutcome,
  } from "../types";

  let {
    result,
    preview = null,
    rollback = null,
    restoring = false,
    onPreview,
    onRestore,
  }: {
    result: LocalRunResult;
    preview?: RestorePreview | null;
    rollback?: RollbackOutcome | null;
    restoring?: boolean;
    onPreview: () => void;
    onRestore: () => void;
  } = $props();

  let confirmationOpen = $state(false);
  const safeCount = $derived(
    preview?.paths.filter((path) => path.safe_to_restore).length ?? 0,
  );
  const externalCount = $derived(
    preview?.paths.filter((path) => !path.safe_to_restore).length ?? 0,
  );
  const ownedPathText = $derived(
    `${safeCount} owned ${safeCount === 1 ? "path" : "paths"}`,
  );
  const externalPathText = $derived(
    `${externalCount} externally changed ${externalCount === 1 ? "path" : "paths"}`,
  );

  const restoreAction = {
    create: "Remove the file this run created",
    update: "Restore the previous version",
    delete: "Bring back the deleted file",
  };
</script>

<section class="restore-panel panel" aria-labelledby="restore-heading">
  <header class="panel-heading">
    <div>
      <h2 id="restore-heading">Undo local changes</h2>
      <p>
        Only files that still match run <code>{result.run_id}</code> can change. Later
        edits stay in place.
      </p>
    </div>
    <ArchiveRestore size={20} aria-hidden="true" />
  </header>

  {#if preview}
    <div class="restore-summary">
      <strong>{ownedPathText} can be restored</strong>
      {#if externalCount}
        <span>{externalPathText} will be preserved</span>
      {/if}
    </div>
    <ul class="restore-paths">
      {#each preview.paths as path (path.path)}
        <li class:external={!path.safe_to_restore}>
          <span class="restore-path-state" aria-hidden="true">
            {#if path.safe_to_restore}
              <CheckCircle2 size={16} />
            {:else}
              <AlertTriangle size={16} />
            {/if}
          </span>
          <div>
            <code>{path.path}</code>
            <small
              >{path.safe_to_restore
                ? restoreAction[path.action]
                : path.current_sha256 === null
                  ? "Leave the file absent"
                  : "Keep the current version"}</small
            >
            <details>
              <summary>Path fingerprints</summary>
              <dl>
                <div>
                  <dt>Current</dt>
                  <dd><code>{path.current_sha256 ?? "not present"}</code></dd>
                </div>
                <div>
                  <dt>Committed</dt>
                  <dd>
                    <code
                      >{path.expected_committed_sha256 ?? "not present"}</code
                    >
                  </dd>
                </div>
              </dl>
            </details>
          </div>
          <strong>
            {path.safe_to_restore
              ? "Ready to restore"
              : "Externally changed - preserve"}
          </strong>
        </li>
      {/each}
    </ul>
    <div class="restore-actions">
      <button
        class="secondary-button"
        type="button"
        disabled={restoring}
        onclick={onPreview}
      >
        Refresh restore preview
      </button>
      <button
        class="danger-button"
        type="button"
        disabled={restoring || safeCount === 0}
        onclick={() => (confirmationOpen = true)}
      >
        {restoring ? "Restoring owned files…" : `Restore ${ownedPathText}`}
      </button>
    </div>
  {:else}
    <div class="view-empty compact">
      <h3>Check which files you can restore</h3>
      <p>Previewing the changes leaves your files untouched.</p>
      <button class="secondary-button" type="button" onclick={onPreview}>
        Preview restore
      </button>
    </div>
  {/if}

  {#if rollback}
    <p class="rollback-result" role="status">
      Restored {rollback.rolled_back}; preserved {rollback.external_conflicts}
      externally changed; {rollback.failed} failed.
    </p>
  {/if}

  <ModalDialog
    open={confirmationOpen}
    title={`Restore files from run ${result.run_id}?`}
    confirmLabel="Restore owned files"
    confirmTone="danger"
    busy={restoring}
    onClose={() => (confirmationOpen = false)}
    onConfirm={() => {
      confirmationOpen = false;
      onRestore();
    }}
  >
    <p>
      Only {safeCount} unchanged journal-owned {safeCount === 1
        ? "path"
        : "paths"}
      will be restored.
    </p>
    {#if externalCount > 0}
      <p>
        {externalPathText} will be preserved.
      </p>
    {/if}
  </ModalDialog>
</section>

<style>
  .restore-panel .panel-heading {
    gap: 16px;
    padding: 20px 24px;
    border-color: var(--hairline);
    overflow-wrap: anywhere;
  }
  .panel-heading h2 {
    font-size: 22px;
    letter-spacing: -0.025em;
  }
  .restore-panel .panel-heading p:last-child {
    margin-top: 4px;
    font-size: 14px;
  }
  .restore-summary,
  .restore-actions {
    gap: 12px;
    padding: 14px 24px;
    border-color: var(--hairline);
    font-size: 14px;
  }
  .restore-summary span,
  .restore-paths li.external {
    color: var(--text);
  }
  .external .restore-path-state {
    color: var(--warning);
  }
  .restore-paths li {
    padding: 18px 24px;
    border-color: var(--hairline);
  }
  .restore-paths li > div {
    gap: 6px;
  }
  .restore-paths li > div > code {
    white-space: normal;
    overflow-wrap: anywhere;
    font-size: 13px;
  }
  .restore-paths li > div > small {
    font-size: 14px;
    text-transform: none;
    color: var(--text);
  }
  .restore-paths li > strong,
  .restore-paths details {
    font-size: 13px;
    white-space: normal;
  }
  .restore-paths summary {
    width: fit-content;
    padding-block: 4px;
  }
  .restore-paths details dl > div {
    grid-template-columns: 90px minmax(0, 1fr);
  }
  .restore-actions {
    flex-wrap: wrap;
  }
  .restore-actions button {
    min-height: 40px;
    font-size: 14px;
  }
</style>

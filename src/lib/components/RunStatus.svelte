<script lang="ts">
  import {
    AlertTriangle,
    ArchiveRestore,
    CheckCircle2,
    CircleDashed,
    RotateCw,
  } from "@lucide/svelte";
  import type { EvidenceLevel, LocalRunResult, SyncResult } from "../types";

  let {
    result,
    executing = false,
    localError = null,
    synchronization = null,
    syncError = null,
    syncing = false,
    onRetrySync = () => {},
    onOpenRestore = null,
  }: {
    result: LocalRunResult | null;
    executing?: boolean;
    localError?: string | null;
    synchronization?: SyncResult | null;
    syncError?: string | null;
    syncing?: boolean;
    onRetrySync?: () => void;
    onOpenRestore?: (() => void) | null;
  } = $props();

  const evidenceText: Record<EvidenceLevel, string> = {
    created_local: "created locally",
    loaded_by_bambu: "loaded by Bambu",
    cloud_id_assigned: "cloud ID assigned",
    ams_verified: "AMS verified",
  };

  type Verdict = {
    tone: "idle" | "progress" | "warning" | "success";
    title: string;
    detail: string;
  };

  const verdict = $derived.by((): Verdict => {
    if (!result) {
      if (executing) {
        return {
          tone: "progress",
          title: "Committing local profiles",
          detail:
            "Follow the steps to see when the backup and local files are ready.",
        };
      }
      if (localError) {
        return {
          tone: "warning",
          title: "Local transaction stopped",
          detail: `${localError} Review the plan, then commit again.`,
        };
      }
      return {
        tone: "idle",
        title: "Waiting for a committed run",
        detail: "Open Review plan and choose Commit migration to start.",
      };
    }
    const count = result.committed_files;
    const files = `${count} local ${count === 1 ? "file" : "files"}`;
    const committed = `${files} committed`;
    const remain = `${files} ${count === 1 ? "remains" : "remain"} committed`;
    if (syncing) {
      return {
        tone: "progress",
        title: "Synchronizing with Bambu Studio",
        detail: `${committed}. Waiting for Bambu Studio to load the profiles and assign cloud IDs.`,
      };
    }
    if (syncError) {
      return {
        tone: "warning",
        title: "Synchronization stopped",
        detail: `${remain}. ${syncError}`,
      };
    }
    if (synchronization?.timed_out) {
      return {
        tone: "warning",
        title: "Synchronization timed out",
        detail: `${remain}. The highest observed evidence is ${evidenceText[synchronization.highest_evidence]}.`,
      };
    }
    if (synchronization) {
      return {
        tone: "success",
        title: "Synchronization observed",
        detail: `${committed}. The highest observed evidence is ${evidenceText[synchronization.highest_evidence]}. AMS verification remains operator-only.`,
      };
    }
    return {
      tone: "success",
      title: committed,
      detail: count
        ? "Open Run details to find your backup checksum and receipt."
        : "This run made no local file changes.",
    };
  });

  const canRetry = $derived(
    Boolean(result) &&
      !syncing &&
      (Boolean(syncError) || Boolean(synchronization?.timed_out)),
  );
  const StatusIcon = $derived(
    verdict.tone === "success"
      ? CheckCircle2
      : verdict.tone === "warning"
        ? AlertTriangle
        : CircleDashed,
  );
</script>

<section
  class="panel run-status"
  data-tone={verdict.tone}
  aria-labelledby="run-status-heading"
>
  <div class="status-text">
    <span class="run-tag"
      >{result
        ? result.run_id
        : executing
          ? "Local transaction"
          : "No committed run"}</span
    >
    {#key verdict.title}
      <h2 id="run-status-heading" class="run-status-headline">
        {verdict.title}
      </h2>
    {/key}
    <p role="status">{verdict.detail}</p>
  </div>
  <span class="verdict-icon" aria-hidden="true"><StatusIcon size={24} /></span>
  {#if (result && onOpenRestore) || canRetry}
    <div class="run-status-actions">
      {#if canRetry}
        <button
          class="btn btn-primary"
          type="button"
          onclick={() => onRetrySync()}
        >
          <RotateCw size={15} /> Retry synchronization
        </button>
      {/if}
      {#if result && onOpenRestore}
        <button class="btn btn-quiet" type="button" onclick={onOpenRestore}>
          <ArchiveRestore size={15} /> Open journal-owned restore
        </button>
      {/if}
    </div>
  {/if}
</section>

<style>
  .run-status {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px 16px;
    overflow-wrap: anywhere;
  }
  .verdict-icon {
    display: grid;
    grid-area: 1 / 1;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--surface-muted);
    color: var(--text-soft);
  }
  [data-tone="success"] .verdict-icon {
    color: var(--bambu-ink);
    background: var(--bambu-soft);
  }
  [data-tone="warning"] .verdict-icon {
    color: var(--warning);
    background: var(--warning-soft);
  }
  [data-tone="progress"] .verdict-icon {
    color: var(--bambu-ink);
  }
  @media (prefers-reduced-motion: no-preference) {
    [data-tone="progress"] .verdict-icon {
      animation: node-orbit 6s linear infinite;
    }
  }
  .status-text {
    display: grid;
    gap: 5px;
  }
  .run-tag {
    color: var(--text-soft);
    font: 12px var(--font-mono);
  }
  .run-status-headline {
    margin: 0;
    font-size: 22px;
    line-height: 1.2;
  }
  .status-text p {
    color: var(--text-soft);
    font-size: 14px;
    line-height: 1.5;
  }
  .run-status-actions {
    grid-column: 2;
    margin: 0;
  }
  .run-status-actions .btn {
    min-height: 36px;
  }
  @media (max-width: 580px) {
    .run-status-actions {
      grid-column: 1 / -1;
    }
  }
</style>

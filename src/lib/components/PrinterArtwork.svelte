<script lang="ts">
  import { api } from "../api";
  import type { PrinterTarget } from "../types";

  let {
    catalogId,
    printer,
  }: {
    catalogId: string;
    printer: PrinterTarget;
  } = $props();

  let artworkUrl = $state<string | null>(null);

  $effect(() => {
    const available = printer.artwork_available && printer.kind === "official";
    const requestedCatalogId = catalogId;
    const requestedPrinterId = printer.id;
    let active = true;
    let createdUrl: string | null = null;
    artworkUrl = null;

    if (available) {
      void api
        .printerArtwork(requestedCatalogId, requestedPrinterId)
        .then((bytes) => {
          if (!active) return;
          createdUrl = URL.createObjectURL(
            new Blob([bytes], { type: "image/png" }),
          );
          artworkUrl = createdUrl;
        })
        .catch(() => {
          if (active) artworkUrl = null;
        });
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  });
</script>

<span class="printer-artwork">
  {#if artworkUrl}
    <img src={artworkUrl} alt={printer.name} />
  {:else}
    <span data-testid="printer-artwork-fallback" aria-hidden="true">
      <svg
        width="44"
        height="44"
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linejoin="round"
        stroke-linecap="round"
      >
        <rect
          x="7"
          y="4"
          width="34"
          height="40"
          rx="4"
          fill="var(--surface-raised)"
        />
        <path d="M7 11h34M7 38h34M12 8h6M34 8h2" />
        <rect
          x="11"
          y="15"
          width="26"
          height="19"
          rx="1.5"
          fill="var(--surface-muted)"
        />
        <path d="M20 15v4l4 4 4-4v-4" fill="var(--surface-raised)" />
        <path d="M18 31h12M19 28h10M21 25h6" stroke="var(--bambu-ink)" />
      </svg>
    </span>
  {/if}
</span>

<style>
  .printer-artwork,
  .printer-artwork > span {
    display: grid;
    width: 3.25rem;
    height: 3.25rem;
    flex: 0 0 auto;
    place-items: center;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .printer-artwork > span {
    color: var(--text-muted);
  }
</style>

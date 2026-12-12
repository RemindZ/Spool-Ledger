<script lang="ts">
  import {
    ArrowLeft,
    ArrowRight,
    CircleCheck,
    LoaderCircle,
  } from "@lucide/svelte";

  let {
    step,
    steps,
    sources,
    targets,
    outputs,
    ready,
    readinessLabel,
    building = false,
    onBack,
    onContinue,
  }: {
    step: number;
    steps: ReadonlyArray<{ title: string; hint: string; next: string }>;
    sources: number;
    targets: number;
    outputs: number;
    ready: boolean;
    readinessLabel: string;
    building?: boolean;
    onBack: () => void;
    onContinue: () => void;
  } = $props();

  const plural = (count: number, one: string) =>
    count === 1 ? one : `${one}s`;
</script>

<div class="actionbar route-bar">
  <div class="step-progress">
    <ol class="route-strand" aria-hidden="true">
      {#each steps as item, index (item.title)}
        <li class:current={index === step} class:done={index < step}></li>
      {/each}
    </ol>
    <p>
      <strong>Step {step + 1} of {steps.length} · {steps[step].title}</strong>
      <small>{steps[step].hint}</small>
    </p>
  </div>
  <div class="summary" class:sr-only={step < steps.length - 1}>
    <span><strong>{sources}</strong> {plural(sources, "source")}</span>
    <span><strong>{targets}</strong> {plural(targets, "target")}</span>
    <span><strong>{outputs}</strong> {plural(outputs, "output")}</span>
  </div>
  <span class="plan-state" class:warning={!ready} role="status"
    >{#if ready && !building}<CircleCheck
        size={16}
        aria-hidden="true"
      />{/if}{building ? "Preparing review" : readinessLabel}</span
  >
  {#if step > 0}
    <button type="button" class="btn btn-quiet route-back" onclick={onBack}
      ><ArrowLeft size={15} aria-hidden="true" /> Back</button
    >
  {/if}
  <button
    class="btn btn-primary route-next"
    type="button"
    aria-busy={building ? "true" : undefined}
    disabled={!ready || building}
    onclick={onContinue}
  >
    {#if building}<LoaderCircle
        class="busy-icon"
        size={18}
        aria-hidden="true"
      /> Building plan…
    {:else}{steps[step].next}<ArrowRight
        size={17}
        aria-hidden="true"
      />{/if}</button
  >
</div>

/** The workspace steps in display order. */
export const WORKSPACE_STEPS = [
  {
    title: "Filament profiles",
    description: "Open a material or check it to select all shown presets.",
    hint: "Pick the presets to migrate. Nothing is written yet.",
    next: "Continue to naming",
    icon: "/design/step-icon-filament.png",
  },
  {
    title: "Naming",
    description: "Preview both names. Keep the defaults or make them your own.",
    hint: "Set how each output will be named in Bambu Studio.",
    next: "Continue to printers",
    icon: "/design/step-icon-naming.png",
  },
  {
    title: "Printers & nozzles",
    description: "Choose the nozzle sizes you use on each printer.",
    hint: "Building a plan does not write any files.",
    next: "Continue to review",
    icon: "/design/step-icon-printer.png",
  },
] as const;
export const STEP_IDS = [
  "step-sources",
  "step-naming",
  "step-targets",
] as const;

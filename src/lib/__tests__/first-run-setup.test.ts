// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import FirstRunSetup from "../components/FirstRunSetup.svelte";
import type { CatalogSource, PrinterTarget } from "../types";

const sources: CatalogSource[] = [
  {
    id: "orca-system-pla",
    name: "Orca PLA",
    vendor: "Generic",
    material: "PLA",
    material_archetype: "PLA",
    material_type: "Standard",
    family: "PLA",
    variant: "",
    source_app: "orca_slicer",
    source_kind: "factory_system",
    compatible_printers: [],
    migration_status: "new",
    warnings: [],
  },
  {
    id: "bambu-user-pla",
    name: "Bambu user PLA",
    vendor: "User",
    material: "PLA",
    material_archetype: "PLA",
    material_type: "Standard",
    family: "PLA",
    variant: "",
    source_app: "bambu_studio",
    source_kind: "user_custom",
    compatible_printers: [],
    migration_status: "new",
    warnings: [],
  },
];

const printers: PrinterTarget[] = [
  {
    id: "official:H2C",
    name: "Bambu Lab H2C",
    code: "H2C",
    kind: "official",
    verified: true,
    artwork_available: false,
    extruder_variants: ["Direct Drive Standard"],
    nozzles: [
      {
        id: "H2C:0.4",
        diameter: "0.4",
        printer_preset_name: "Bambu Lab H2C 0.4 nozzle",
        selected: false,
        supported: true,
      },
    ],
  },
];

afterEach(cleanup);

describe("first-run setup", () => {
  it("keeps keyboard focus clear of the sticky title and action bars", () => {
    const source = readFileSync(
      "src/lib/components/FirstRunSetup.svelte",
      "utf8",
    );
    expect(source).toMatch(
      /:global\(html\):has\(\.first-run-setup\)\s*\{[^}]*scroll-padding-block:\s*6rem 10rem/s,
    );
  });

  it("explains the next choice and updates the summary when a nozzle is removed", async () => {
    render(FirstRunSetup, {
      catalogId: "targets:1",
      sources,
      printers,
      onComplete: vi.fn(),
    });

    const status = screen.getByRole("status");
    const next = screen.getByRole("button", { name: "Continue to migration" });
    expect(status).toHaveTextContent("Select a printer to continue.");
    await fireEvent.click(screen.getByLabelText("Enable Bambu Lab H2C"));
    expect(status).toHaveTextContent("2 matching profiles");
    expect(status).toHaveTextContent("1 printer");
    expect(next).toBeEnabled();
    await fireEvent.click(screen.getByLabelText("Bambu Lab H2C 0.4 mm nozzle"));
    expect(status).toHaveTextContent("Choose a nozzle for Bambu Lab H2C.");
    expect(next).toBeDisabled();
  });

  it("disables unavailable libraries and explains how to restore a cleared filter", async () => {
    render(FirstRunSetup, {
      catalogId: "targets:1",
      sources: [sources[0]],
      printers,
      onComplete: vi.fn(),
    });

    expect(screen.getByLabelText("Bambu Studio, 0 profiles")).toBeDisabled();
    expect(screen.getByLabelText("User / custom, 0 profiles")).toBeDisabled();
    await fireEvent.click(screen.getByLabelText("OrcaSlicer, 1 profile"));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Select a source app.",
    );
  });

  it("uses real source counts and completes with explicit filters and printer defaults", async () => {
    const onComplete = vi.fn();
    render(FirstRunSetup, {
      catalogId: "targets:1",
      sources,
      printers,
      onComplete,
    });

    expect(screen.getByLabelText("OrcaSlicer, 1 profile")).toBeChecked();
    expect(screen.getByLabelText("Bambu Studio, 1 profile")).toBeChecked();
    const continueButton = screen.getByRole("button", {
      name: "Continue to migration",
    });
    expect(continueButton).toBeDisabled();

    await fireEvent.click(screen.getByLabelText("Enable Bambu Lab H2C"));
    expect(continueButton).toBeEnabled();
    await fireEvent.click(continueButton);

    expect(onComplete).toHaveBeenCalledWith({
      sourceApps: new Set(["orca_slicer", "bambu_studio"]),
      sourceKinds: new Set(["factory_system", "user_custom"]),
      enabledPrinterIds: new Set(["official:H2C"]),
      selectedNozzles: { "official:H2C": new Set(["0.4"]) },
    });
  });

  it("blocks a source application and profile-type combination with no real profiles", async () => {
    render(FirstRunSetup, {
      catalogId: "targets:1",
      sources,
      printers,
      onComplete: vi.fn(),
    });

    await fireEvent.click(screen.getByLabelText("OrcaSlicer, 1 profile"));
    await fireEvent.click(screen.getByLabelText("User / custom, 1 profile"));
    await fireEvent.click(screen.getByLabelText("Enable Bambu Lab H2C"));

    expect(
      screen.getByText(
        "No discovered profiles match this source and profile-type combination.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Continue to migration" }),
    ).toBeDisabled();
  });
});

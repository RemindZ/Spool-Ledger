# Changelog

All notable changes to Spool Ledger (Bambu Filament Migrator) are recorded here. Versions follow [Semantic Versioning](https://semver.org/).

## [1.1.1] - 2026-12-12

### Changed

- Spool Ledger uses the same green spool icon on Windows and macOS, in Windows setup and uninstall, and in the browser tab.
- The README illustrates how one profile maps to two nozzle sizes. The 32-second tour plays in GitHub’s video player at 1080p with sound.

Migration, backup and restore behavior is unchanged from v1.1.0.

## [1.1.0] - 2026-12-12

The redesigned workspace is available for Windows x64, with a universal macOS alpha for testing.

### Added

- A filament picker that starts with materials, narrows to a type, then lists the exact presets grouped by manufacturer. Material cards show preset and manufacturer counts, a selection meter, and a checkbox that selects every visible preset in that material.
- Material and type classification in the source catalog. The material comes from each preset's filament type, and the type (for example Matte, Silk, High speed, Carbon fiber, or Glass fiber) comes from its name. Presets without a recognised type stay under their material as Standard, and presets without a material appear under Other.
- Mouse Back and Forward buttons and Alt+Left and Alt+Right retrace the picker levels you visited.
- **Run & verify** shows a step rail with the time each finished step took, measured by the app's backend.

### Changed

- First-run setup groups the source apps, profile types and default nozzle sizes. The three workspace steps share a horizontal header and use the full panel width.
- Review can jump to the first blocked operation. Run results keep local creation, Bambu loading, cloud IDs and the operator’s AMS check separate.
- New sage light theme and lifted charcoal dark theme. The title bar, step spines, step headers, and the run rail header stay dark in both themes.
- The workspace is a three-step accordion: **Filament profiles**, **Naming**, and **Printers & nozzles**. **Continue** walks the steps, and the last step builds the plan.
- The theme control is one button that cycles Automatic, then the opposite theme, then the remaining one.
- Source, manufacturer, compatible printer, and migration status filters are checklists where every value starts checked. Use **Reset filters** to see all presets again without losing your selection.
- Source folders and discovery refresh moved into the **Catalog** menu at the bottom of the filament picker.
- Naming uses two columns, and printers appear as a card grid.
- The **Setup** and **Run & evidence** tabs are now **Workspace** and **Run & verify**.

### Fixed

- A synchronization timeout now stays visible even when the monitor sends a final timestamp. Retrying uses the current run.
- Long filter menus scroll inside the window. Narrow windows keep the material cards and controls accessible.

## [1.0.0] - 2026-09-29

Tagged build. The macOS job was cancelled and no v1.0.0 installers were published.

### Added

- Update notice. At launch, Spool Ledger reads the public GitHub release list once. When a newer release exists, you can open its release page in your browser, dismiss the notice until the next launch, or skip that version. Nothing is downloaded or installed automatically.
- Run status card on **Run & evidence**. It states the outcome first and places **Retry synchronization** and **Open journal-owned restore** beside it.
- Per-field **Variable** menus in the naming templates, and an output line under each template that shows the name it will produce.
- Filter chips for source application, manufacturer, material, and status, with a **More filters** menu for origin, family, variant, and compatible printer. Each chip shows how many values are selected.
- `AGENTS.md` review rules for Codex pull request reviews.

### Changed

- The workspace chrome is one window bar and one toolbar. Panels carry step numbers, and the setup intro card is gone, which gives the workspace more room.
- The theme control moved into the appearance menu in the window bar.
- The 11 execution steps collapse into one progress bar with **Show steps**.
- The backup hash, receipt path, and plan ID moved into a collapsible **Run details** section.
- The support card appears only after a successful run.
- Releases are published as normal GitHub releases instead of pre-releases, so the newest release appears as Latest on the repository page.
- macOS remains an unsigned, unnotarized alpha preview in this release.
- Skipped and blocked operations on **Run & evidence** use their own icons and colors instead of the success style.

### Fixed

- Migrations from OrcaSlicer 2.4 no longer stop with "unclassified fields". The 35 OrcaSlicer-only filament settings that Bambu Studio does not have are now classified and left out of generated profiles. An inactive OrcaSlicer chamber temperature is never turned into an active Bambu chamber target.
- All text and controls meet WCAG AA contrast in light and dark themes, and focus rings are clearly visible.
- The printer artwork no longer covers the printer name, and the drive mode count uses correct grammar.
- Execution step names are no longer cut off.
- The destination account menu names the empty state instead of appearing blank.
- The migration plan no longer scrolls the whole window sideways on narrow windows.

## [0.9.0] - 2026-09-12

First public beta.

### Added

- Select OrcaSlicer or Bambu Studio factory and custom presets, plus installed official Bambu printers and nozzles.
- Review a frozen migration plan before creating local profiles.
- Back up affected files and keep transaction journals and receipts.
- Track local creation, Bambu loading, cloud ID assignment, and operator AMS verification separately.
- Restore only transaction-owned files whose current hashes still match the recorded run.
- Unsigned Windows x64 packages and an unsigned, unnotarized macOS alpha preview.

[1.1.1]: https://github.com/RemindZ/Spool-Ledger/releases/tag/v1.1.1
[1.1.0]: https://github.com/RemindZ/Spool-Ledger/releases/tag/v1.1.0
[1.0.0]: https://github.com/RemindZ/Spool-Ledger/compare/v0.9.0...v1.0.0
[0.9.0]: https://github.com/RemindZ/Spool-Ledger/releases/tag/v0.9.0

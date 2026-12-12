<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/marketing/graphics/spool-ledger-header.png" />
    <source type="image/webp" srcset="docs/marketing/graphics/spool-ledger-header.webp" />
    <img src="docs/marketing/graphics/spool-ledger-header.gif" alt="Spool Ledger · Bambu Filament Migrator, with rotating filament spools" width="100%" />
  </picture>
</p>

<h2 align="center">Bring your filament profiles to Bambu Studio</h2>

<p align="center">
  Pick the OrcaSlicer profiles you already use. Give them names you recognize.<br />
  Review every printer and nozzle combination before you save a single file.
</p>

<p align="center">
  <strong><a href="https://github.com/RemindZ/Spool-Ledger/releases/tag/v0.9.0">Download the v0.9.0 beta</a></strong>
  &nbsp; · &nbsp; <a href="https://raw.githubusercontent.com/RemindZ/Spool-Ledger/main/docs/marketing/videos/spool-ledger-launch.mp4">32-second tour with sound</a>
  &nbsp; · &nbsp; <a href="#your-first-migration">Get started</a>
</p>

<p align="center">Windows 11 x64 · Free and open source · No telemetry</p>

<a href="https://raw.githubusercontent.com/RemindZ/Spool-Ledger/main/docs/marketing/videos/spool-ledger-launch.mp4">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/screenshots/workspace-materials.png" />
    <img src="docs/marketing/graphics/launch-preview.webp" width="100%" alt="Download the tour with sound. The silent preview shows three sample PLA profiles, two nozzle sizes and six operations, ending with Bambu Studio sync and AMS confirmation pending." />
  </picture>
</a>

<p align="center">
  <sub>Synthetic demo · Three PLA profiles, two nozzle sizes, six changes to review. <a href="docs/marketing/README.md">Film guide</a> · <a href="https://raw.githubusercontent.com/RemindZ/Spool-Ledger/main/docs/marketing/videos/spool-ledger-vertical.mp4">16-second vertical MP4</a></sub>
</p>

## Your first migration

Open Bambu Studio once, sign in and add your official printer. If you use OrcaSlicer, make sure the profiles you want are installed on this computer.

1. **Pick your library.** On first launch, choose your source apps, profile types, printers and default nozzles. These choices only set up the workspace.
2. **Choose filaments.** Open a material to browse individual presets. Check the box on a material or type to select the entire visible group. Use **Show selected only** to check your list.
3. **Check the names.** Keep the defaults or change how the slicing preset and the AMS custom filament will appear. You can turn either output off under **Outputs**.
4. **Choose nozzles.** Select the sizes you use for each printer, then choose **Continue to review**. You can still change your mind.
5. **Review and save.** Check the proposed changes. Resolve any blocked rows, choose **Commit migration** and confirm. Save any open work in Bambu Studio first. Spool Ledger asks it to close gracefully.

![The light workspace showing selected PLA and PETG profiles, filters and the next step](docs/screenshots/workspace-materials.png)

<details>
<summary><strong>See setup, inventory and theme options</strong></summary>

Choose the printers you actually use. You can change them later in **Manage enabled printers**.

![First-run choices for source apps, profile types and default nozzle sizes](docs/screenshots/setup-workspace.png)

While Spool Ledger reads the catalog, your source files stay untouched.

![Profile inventory with a count of the presets read so far](docs/screenshots/inventory-loading.png)

Choose automatic, light or dark appearance. All screenshots use synthetic data and the built-in printer illustration.

![The same setup in light and dark themes](docs/screenshots/theme-comparison.png)

</details>

## What happens if something changes?

**A name already exists.** Use the blocked-row button to find the conflict. Rename the output, skip it or explicitly choose a supported update. Spool Ledger checks the plan again. It stops if the source or destination changes before the write.

**A target profile is missing.** In **Target profile required**, choose a validated Bambu profile or remove the affected filaments. Spool Ledger never makes up a template or silently passes through unknown settings.

**You want to undo a run.** Open **Restore** to preview the files. Spool Ledger can undo changes to files recorded by that run only while their contents still match. Files you edited afterward stay yours.

<details>
<summary><strong>See a blocked plan and a restore preview</strong></summary>

![The plan flags a settings mismatch for a single nozzle and disables commit](docs/screenshots/review-plan.png)

![Restore distinguishes files it can undo from later edits it will preserve](docs/screenshots/restore-preview.png)

</details>

## How do I know it worked?

**Run & verify** shows four separate checks. Bambu Studio handles its own synchronization. Check your printer or AMS before recording the last step.

| Status            | What it tells you                                                        |
| ----------------- | ------------------------------------------------------------------------ |
| Created locally   | Spool Ledger saved and checked the files on this computer.               |
| Loaded by Bambu   | Bambu Studio recognized the profiles.                                    |
| Cloud ID assigned | A unique setting ID appeared during sync.                                |
| AMS confirmed     | You checked the listed targets in the AMS view and confirmed visibility. |

![A synthetic run with cloud IDs assigned and the AMS check still pending](docs/screenshots/run-evidence.png)

If sync times out, the local files stay in place. Check Bambu Studio and use **Retry synchronization**. You can also [read about receipts and recovery](docs/receipts.md).

## Current support

| Platform       | Availability                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Windows 11 x64 | Public beta v0.9.0. Choose the setup installer, MSI or portable executable.                                             |
| macOS          | Universal alpha preview. **macOS needs more testing.** [Send feedback](https://github.com/RemindZ/Spool-Ledger/issues). |
| Linux          | Not release-supported.                                                                                                  |

Packages are unsigned and the macOS preview is unnotarized. See [download and checksum guidance](docs/release/unsigned-release-notice.md). The screenshots and films show the redesigned workspace on the main branch. The v0.9.0 downloads use the earlier interface.

## What it does

Spool Ledger reads OrcaSlicer system and user presets and Bambu Studio user presets. It creates Bambu slicing presets and custom filament identities for **installed official Bambu printers**. You can also register a source folder under **Catalog**. Removing that registration leaves your files in place.

<details>
<summary><strong>Privacy, backups and compatibility</strong></summary>

- Spool Ledger requests no Bambu credentials and makes no requests to Bambu cloud services. The update check reads public GitHub release information. It sends no profile data.
- The migration engine resolves inheritance and [checks fields](docs/field-policy.md) before transfer. It stops on unsupported settings, unsafe names, unresolved inheritance and identity conflicts.
- The plan records source fingerprints and destination state. The writer stages and validates files, makes a backup, then records exact changes in a journal and receipt. Restore never unpacks a full account backup over your files.
- A local filament ID is separate from the `PFUS` setting ID that Bambu Studio may obtain during sync. Spool Ledger never creates a cloud ID. The receipt distinguishes `created_local`, `loaded_by_bambu`, `cloud_id_assigned` and operator-recorded `ams_verified`.
- Receipts may contain local paths and identifiers. Review them before sharing. Printer cover art stays on your computer.

</details>

<details>
<summary><strong>Earlier narrated tour</strong> · previous interface</summary>

This 61-second showcase uses the earlier desktop interface in a temporary demonstration workspace. It shows local creation. Bambu Studio synchronization and your printer or AMS check come next. [Production notes](docs/marketing/AI-DISCLOSURE.md#product-facing-showcase-v5)

https://github.com/user-attachments/assets/92cafb6c-3c00-48e3-aed0-8e0e4b72615d

</details>

<details>
<summary><strong>Build and test from source</strong></summary>

Use Node.js 24 and Rust 1.88. The Windows build also needs WebView2.

```bash
npm ci
npm test -- --run
npm run check
npm run lint
npm run format:check
npm run build
npm run visual:check
npm run release:check
npm audit
cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check
cargo test --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings
```

Run the desktop app with `npm run tauri dev`. For visual development, run `npm run dev` and open [the synthetic workspace](http://localhost:1420/tests/visual/). It uses the real controls with sample data. It cannot perform a migration.

Build the Windows packages separately to avoid the Tauri executable lock.

```bash
npm run tauri build -- --bundles nsis
npm run tauri build -- --bundles msi
npm run tauri build -- --no-bundle
```

See the [release process](docs/release/RELEASING.md), [product scope](SCOPE.md), [design](DESIGN.md) and [contributor guidelines](CONTRIBUTING.md).

</details>

## Support and license

[Report an issue](https://github.com/RemindZ/Spool-Ledger/issues) · [Contribute](CONTRIBUTING.md) · [Buy me a coffee](https://buymeacoffee.com/Remitec)

Spool Ledger is independent software. It is not affiliated with or endorsed by Bambu Lab or the OrcaSlicer project.

Copyright (C) 2026 Matthias (RemindZ). Licensed under [AGPL-3.0](LICENSE). See [NOTICE.md](NOTICE.md).

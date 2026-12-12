## What’s new in v1.1.0

Spool Ledger now guides you through three steps before review. Pick your filament profiles, preview their names, then choose the printers and nozzles you use.

- Browse by material and type, or select all visible presets for a material in one click. **Reset filters** keeps your selections.
- Jump straight to the first blocked item in **Review plan** before writing any files.
- **Run & verify** shows how long each step took. If sync times out, retry it for the same run. You still need to check visibility on your printer or AMS yourself.

## Unsigned initial release

All v1.1.0 packages are unsigned. **Windows 11 x64** is supported. **macOS is an unnotarized alpha preview** for Apple Silicon and Intel. We need more testing, especially on Intel Macs and macOS 12. Linux is unsupported.

Please [share feedback](https://github.com/RemindZ/Spool-Ledger/issues) with your OS, hardware, slicer versions and app version. Leave out credentials, account IDs and live profiles.

### Included artifacts

| Choose this download | File |
| --- | --- |
| Windows installer for most users | `Spool-Ledger-v1.1.0-windows-x64-setup.exe` |
| Windows MSI installer | `Spool-Ledger-v1.1.0-windows-x64.msi` |
| Windows portable app | `Spool-Ledger-v1.1.0-windows-x64-portable.exe` |
| macOS universal alpha | `Spool-Ledger-v1.1.0-macos-universal.dmg` |

### Before opening the app

- Windows SmartScreen may warn before opening an installer or portable executable. Verify `SHA256SUMS.txt` and the GitHub provenance attestation before continuing.
- macOS Gatekeeper may require right-clicking the application and choosing **Open**, or approving it in **System Settings > Privacy & Security**. Do not disable Gatekeeper globally.

Compare your file’s SHA-256 hash with its entry in `SHA256SUMS.txt`. If you downloaded all four packages, check them together with this command.

```bash
sha256sum -c SHA256SUMS.txt
```

To verify the GitHub build, replace `<downloaded-file>` with your file name.

```bash
gh attestation verify <downloaded-file> -R RemindZ/Spool-Ledger
```

See the compatibility records for [Windows x64](https://github.com/RemindZ/Spool-Ledger/blob/v1.1.0/docs/compatibility/windows-x64-baseline.md) and [macOS](https://github.com/RemindZ/Spool-Ledger/blob/v1.1.0/docs/compatibility/macos-universal-baseline.md).

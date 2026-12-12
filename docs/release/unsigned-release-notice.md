## What’s new in v1.1.1

Look for the white spool on a green tile. The same icon now appears on Windows and macOS, in Windows setup and uninstall, and in the browser tab.

The [32-second tour](https://github.com/RemindZ/Spool-Ledger/tree/v1.1.1#bring-your-filament-profiles-to-bambu-studio) shows how three PLA profiles become six changes across two nozzle sizes. Use the speaker button for sound or [download the original 1080p film](https://raw.githubusercontent.com/RemindZ/Spool-Ledger/v1.1.1/docs/marketing/videos/spool-ledger-launch.mp4).

Migration, backup and restore behavior is unchanged from v1.1.0.

## Unsigned downloads

All v1.1.1 packages are unsigned. **Windows 11 x64** is supported. **macOS is an unnotarized alpha preview** for Apple Silicon and Intel. We need more testing, especially on Intel Macs and macOS 12. Linux is unsupported.

Please [share feedback](https://github.com/RemindZ/Spool-Ledger/issues) with your OS, hardware, slicer versions and app version. Leave out credentials, account IDs and live profiles.

### Choose your download

| Platform | Download |
| --- | --- |
| Windows installer for most users | [Spool-Ledger-v1.1.1-windows-x64-setup.exe](https://github.com/RemindZ/Spool-Ledger/releases/download/v1.1.1/Spool-Ledger-v1.1.1-windows-x64-setup.exe) |
| Windows MSI installer | [Spool-Ledger-v1.1.1-windows-x64.msi](https://github.com/RemindZ/Spool-Ledger/releases/download/v1.1.1/Spool-Ledger-v1.1.1-windows-x64.msi) |
| Windows portable app | [Spool-Ledger-v1.1.1-windows-x64-portable.exe](https://github.com/RemindZ/Spool-Ledger/releases/download/v1.1.1/Spool-Ledger-v1.1.1-windows-x64-portable.exe) |
| macOS universal alpha | [Spool-Ledger-v1.1.1-macos-universal.dmg](https://github.com/RemindZ/Spool-Ledger/releases/download/v1.1.1/Spool-Ledger-v1.1.1-macos-universal.dmg) |

### Before opening the app

- Windows SmartScreen may warn before opening an installer or portable executable. Verify [SHA256SUMS.txt](https://github.com/RemindZ/Spool-Ledger/releases/download/v1.1.1/SHA256SUMS.txt) and the GitHub provenance attestation before continuing.
- macOS Gatekeeper may require right-clicking the application and choosing **Open**, or approving it in **System Settings > Privacy & Security**. Do not disable Gatekeeper globally.

Compare your file’s SHA-256 hash with its entry in [SHA256SUMS.txt](https://github.com/RemindZ/Spool-Ledger/releases/download/v1.1.1/SHA256SUMS.txt). If you downloaded all four packages, check them together with this command.

```bash
sha256sum -c SHA256SUMS.txt
```

To verify the GitHub build, replace `<downloaded-file>` with your file name.

```bash
gh attestation verify <downloaded-file> -R RemindZ/Spool-Ledger
```

See the compatibility records for [Windows x64](https://github.com/RemindZ/Spool-Ledger/blob/v1.1.1/docs/compatibility/windows-x64-baseline.md) and [macOS](https://github.com/RemindZ/Spool-Ledger/blob/v1.1.1/docs/compatibility/macos-universal-baseline.md).

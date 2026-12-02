# Fracturius

**Build. Simulate. Evolve.**

The public Fracturius website and Windows download page live in this repository. The engine implementation itself is maintained separately in [FRACTURIUS-GAME-ENGINE](https://github.com/catxproductions/FRACTURIUS-GAME-ENGINE).

## Website

- [Engine overview](index.html)
- [Windows downloads](download.html)

The download page checks this repository's public GitHub Releases and lists published releases that include a Windows asset.

## Publishing a Windows build

1. Open the [Fracturius Releases page](https://github.com/catxproductions/Fracturius/releases).
2. Choose **Draft a new release**.
3. Create a version tag such as `v0.1.0`.
4. Attach the Windows executable (or Windows installer/archive) as a release asset.
5. Publish the release.

The download page detects `.exe`, `.msi`, and `.zip` assets automatically. It prioritizes an executable, then an installer, then an archive. Draft and prerelease entries are not shown in the public stable-download selector.

No installer or executable is included in this repository by default. The download page will say when no Windows build has been published yet; it will never invent a download URL.

## Repository separation

- **This repository:** public project website, release information, and Windows downloader.
- **FRACTURIUS-GAME-ENGINE:** engine source code, physics, rendering, input, tests, and implementation documentation.

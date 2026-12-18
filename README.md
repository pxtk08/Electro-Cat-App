<div align="center">

<img src="https://raw.githubusercontent.com/pxtk08/Electro-Cat-Web/main/ava-ec.jpg" alt="Electro Cat" width="96" height="96" />

# Electro Cat

**Desktop waypoint manager for Unicore (Genshin Impact) on Windows.**
Browse, auto-download, and apply verified waypoint routes to `C:\uni` in one click.

[![Latest Release](https://img.shields.io/github/v/release/pxtk08/Electro-Cat-App?style=flat-square&color=b598ff&label=Latest)](https://github.com/pxtk08/Electro-Cat-App/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/pxtk08/Electro-Cat-App/total?style=flat-square&color=5fd6c0&label=Downloads)](https://github.com/pxtk08/Electro-Cat-App/releases)
[![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11-60b4ff?style=flat-square)](https://github.com/pxtk08/Electro-Cat-App/releases/latest)
[![Languages](https://img.shields.io/badge/Languages-VI%20%C2%B7%20EN%20%C2%B7%20RU%20%C2%B7%20PT%20%C2%B7%20ZH%20%C2%B7%20JA-f0b94d?style=flat-square)](#-supported-languages)
[![Discord](https://img.shields.io/badge/Discord-Join%20Server-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.gg/yZXXvqutAS)

[**Download Installer (.exe)**](https://github.com/pxtk08/Electro-Cat-App/releases/latest) · [**Web Archive**](https://pxtk08.github.io/Electro-Cat-Web/#/files) · [**Usage Guide**](https://pxtk08.github.io/Electro-Cat-Web/#/guide/huong-dan-su-dung-app) · [**FAQ**](https://pxtk08.github.io/Electro-Cat-Web/#/faq)

</div>

---

## Preview

<p align="center">
  <img src="https://raw.githubusercontent.com/pxtk08/Electro-Cat-Web/main/screens/inazuma.webp?v=114" alt="Electro Cat main library view" width="100%" />
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/pxtk08/Electro-Cat-Web/main/screens/store.webp?v=114" alt="Built-in data store and auto-download" width="100%" />
</p>

## Key Features

- **One-click apply + instant Undo:** Click **Use** to copy `waypoints.json` straight into `C:\uni` with automatic backup of your previous file. No manual unzipping or File Explorer juggling.
- **Built-in Data Store & Auto-Sync:** Download packs by language or region right inside the app, with optional **Auto-download new / missing files** on launch and every 24 hours.
- **Verified Official Packs:** Every official pack is integrity-checked (Ed25519 signature + SHA-256) before import.
- **Unofficial Files & Drag-and-Drop:** Drop external `.zip`, `.rar`, or `.json` files anywhere onto the window to unpack, rename, favorite, and sort by region.
- **Built-in Interactive Guide:** First-launch walkthrough right inside the app (reopen anytime via `?` in the bottom-right corner), plus full illustrated guides on the web.
- **Customizable UI:** Light/Dark/Schedule modes, presets, per-region accent colors, grid/list layout, and custom wallpapers.

## Quick Start

1. Download and run `ElectroCat-Setup-x.x.x.exe` from [**GitHub Releases**](https://github.com/pxtk08/Electro-Cat-App/releases/latest).
2. Pick your default language and link your `C:\uni` folder (auto-detected).
3. Open the cloud icon (**Download / update data**) to fetch your packs, click **Use** on any route, then click **Load Items** inside Unicore (`Teleports -> Custom`).

Full step-by-step screenshots: [**Using Waypoint Files with Electro Cat App**](https://pxtk08.github.io/Electro-Cat-Web/#/guide/huong-dan-su-dung-app).

## Windows SmartScreen & Integrity Check

Electro Cat is an independent open-source project without a paid EV code-signing certificate, so Windows Defender SmartScreen may show *"Windows protected your PC"* on first launch.

- To continue: click **More info** -> **Run anyway**.
- To verify your downloaded installer matches the official GitHub Release: compare its SHA-256 hash listed in the release notes using Command Prompt / PowerShell:

```powershell
certutil -hashfile ElectroCat-Setup-x.x.x.exe SHA256
```

## Supported Languages

`Tiếng Việt (VI)` · `English (EN)` · `Русский (RU)` · `Português (PT)` · `简体中文 (ZH)` · `日本語 (JA)`

## Development

```bash
npm install
npm start       # launch Electron app locally
npm test        # run unit & security test suites
```

## Disclaimer

Electro Cat is a local file manager and convenience launcher created by **pxtk.08**. It is not affiliated with HoYoverse or Cognosphere. Use third-party tools responsibly and at your own risk.

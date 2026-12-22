# LiquidCanvas Launcher

A redesigned, 100% self-contained **Soft Studio OS Launcher** for Spotify (via Spicetify), powered by the complete **GlassCanvas** engine underneath.

## Launcher UI & Features
- **Open-Air Home Screen:** Centered hero player with animated motion album covers (single-decoder budget), upcoming-only **Up Next** horizontal strip, **Quick Play** 3×2 true square cover grid, **Playlists** stacked list, **Saved Albums**, and **Recently Played**.
- **Top Pill Navigation & Smart Bottom Bar:** Floating `Home / Browse / Library` pill bar, live Search capsule, circular quick-controls/settings menu, and a floating bottom playback bar that stays tucked away at the top of Home and reveals on scroll or subpages.
- **Persistent Side Panel (`Lyrics | Queue`):** Non-full-screen floating panel hosting **SpicyLyrics** (with parallel fallback racing across Spotify `color-lyrics`, SpicyLyrics API, and LRCLIB) and a clear **Queue** view with an elevated **Now Playing** card at the top, **Up Next** header with count underneath, instant `0ms` optimistic Add/Remove-from-Queue, and right-aligned hover-only queue-with-`×` remove buttons.
- **Full-Screen Cinema Theater Stage (`Shift+T`):** Full-bleed Canvas video backdrop with optional centerable layout (unselect Lyrics/Queue to center artwork & controls), 3-second smart idle zoom (keeps Lyrics or Queue open while dimming chrome), and a redesigned **Up Next** queue panel with song count, total runtime, and track durations (no redundant Now Playing card).
- **Bespoke Artist Page:** Apple Music–inspired editorial hero with extracted per-artist brand color, distinctive typography & AudioDB wordmark logos, monthly listeners, world rank, top cities, **Essential Albums**, top songs with playcounts, discography tabs, bio, and fast background-enriched caching with prefetching.
- **Clickable Multi-Artist & Album Links:** Every individual artist name opens its own Artist Page; clicking a song title opens its album and highlights the track (automatically cleared on any other song interaction), while clicking the album text opens the album cleanly.
- **Instant Spotlight Palette (`Ctrl+K` / `Cmd+K`):** Capture-phase command & search palette blocking Spotify's native white search modal, with fast parallel song search and quick launcher actions.
- **Add-to-Playlist Picker:** Shows existing playlist membership right at the top, supports hover-to-remove directly from playlists, and updates button states immediately.
- **True Play / Continuation Memory:** Normalizes Spotify context URIs and persists per-collection `{ trackUri, trackUid, positionMs }` across sessions (`lcl-collection-resume-v1`) so pressing Play on a previously played album or playlist continues cleanly via `skipTo` + `seekTo` instead of restarting from Track 1.
- **Distinct Shuffle & Repeat Indicators:** Separate visual states and icons for Normal vs Smart Shuffle and Playlist/Album vs Single-Song Repeat across Home, Bottom Bar, and Theater.
- **Mouse Back / Forward Navigation:** Capture-phase side button support (`button 3` / `button 4`) and keyboard shortcuts across the full 40-entry view history & forward stack (dismisses overlays first and passes through untouched inside Portal mode).

## Full GlassCanvas Engine Retained
- **3 Glass Materials:** **Frosted**, **Liquid** (default), and **Clear** — with per-material sliders, one-click reset, and graceful OS accessibility fallbacks (`prefers-reduced-transparency` / `prefers-reduced-motion`).
- **5 Backdrop Engines:** **Blur** (CSS), **Fluid** (static Kawarp WebGL), **Animated** (audio-reactive Kawarp WebGL), **Canvas** (full-res video + Motion Artwork fallback with instant `0ms` track transitions & no abort storms), and **Visualizer** (optional Vivy integration with inline fallback).
- **5 Performance Profiles & Power Awareness:** **Max Effect**, **Memory Saver**, **Battery Saver**, **Max Saver**, and **Custom** — with separate Plugged In / On Battery defaults & configs, live telemetry HUD, Peek button, dynamic WCAG contrast colour engine, 6 lazy-loaded fonts, Deep Sleep, and frameless Windows window controls with per-button instant luminance contrast.

## Keyboard & Mouse Shortcuts
| Input | Action |
| :--- | :--- |
| `Ctrl+K` / `Cmd+K` | Open / close Spotlight Command Palette |
| `Shift+T` | Toggle Full-Screen Cinema Theater Stage |
| `Ctrl+Shift+L` | Jump to Library view |
| `Mouse Back` / `Alt+Left` | Navigate back (or close active overlay) |
| `Mouse Forward` / `Alt+Right` | Navigate forward |
| `Space` | Play / Pause (while Theater Stage is open) |
| `Esc` | Close active overlay or side panel |

## Diagnostics
Open Spotify DevTools (`spicetify enable-devtools`) and run:
```js
LiquidCanvasLauncher.diagnostics()
```
Returns OS, Spotify version, WebGL/codec, battery, active profile/engine, window-control, and launcher UI health JSON.

## Install / Apply (Spicetify CLI)
```powershell
spicetify config current_theme LiquidCanvasLauncher color_scheme auto
spicetify config inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

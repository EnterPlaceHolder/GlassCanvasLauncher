# GlassCanvasLauncher

A redesigned, 100% self-contained **Soft Studio OS Launcher** for Spotify (via Spicetify), powered by the complete **GlassCanvas** engine underneath.

![GlassCanvasLauncher — Soft Studio OS Home in Dark Mode](screenshots/home-dark.jpg)

## Visual Showcase

| Home (Dark Mode) | Home (Light Mode) |
| :---: | :---: |
| ![Home Dark Mode](screenshots/home-dark.jpg) | ![Home Light Mode](screenshots/home-light.jpg) |
| *Open-Air Home hero, Up Next strip, Quick Play grid, and Playlists over an adaptive dark backdrop* | *Same Soft Studio OS layout adapted cleanly to Light mode with crisp contrast and glass depth* |

| Artist Page — Editorial Dark Mode | Artist Page — Dynamic Brand Colour |
| :---: | :---: |
| ![Artist Page Drake Dark Mode](screenshots/artist-drake-dark.jpg) | ![Artist Page J. Cole Dark Mode](screenshots/artist-jcole-dark.jpg) |
| *Apple Music–inspired hero with custom wordmark, world rank, monthly listeners, and Essential Albums* | *Per-artist ambient colour extraction, custom logo, quick playback actions, and curated essentials* |

| Artist Page — Light Mode | Album Detail — Light Mode |
| :---: | :---: |
| ![Artist Page Kanye West Light Mode](screenshots/artist-kanye-light.jpg) | ![Album Detail OCTANE Light Mode](screenshots/album-light.jpg) |
| *Light-mode editorial artist view with live Play/Pause state and floating bottom control bar* | *Clean album header, numbered tracklist, and adaptive light glass playback pill* |

| Browse & Genres | Library — Saved Albums Grid |
| :---: | :---: |
| ![Browse and Genres](screenshots/browse-genres.jpg) | ![Library Saved Albums Grid](screenshots/library-albums.jpg) |
| *Spotify / Library search toggle, filter pills, and colour-coded genre tile grid* | *Full-width 6-column cover grid for saved albums with floating playback bar* |

| Spotlight Palette — Commands (`Ctrl+K`) | Spotlight Palette — Live Search (`Ctrl+K`) |
| :---: | :---: |
| ![Spotlight Palette Commands](screenshots/spotlight-commands.jpg) | ![Spotlight Palette Live Search](screenshots/spotlight-search.jpg) |
| *Instant keyboard command launcher for views, SpicyLyrics, Queue, Theater Stage, and Settings* | *Fast parallel Spotify and library search with live track thumbnails and playlist jumps* |

## Launcher UI & Features
- **Open-Air Home Screen:** Centered hero player with animated motion album covers (single-decoder budget), upcoming-only **Up Next** horizontal strip, **Quick Play** 3×2 true square cover grid, **Playlists** stacked list, **Saved Albums**, and **Recently Played**.
- **Top Pill Navigation & Smart Bottom Bar:** Floating `Home / Browse / Library` pill bar, live Search capsule with a clickable `Ctrl K` keycap hint (auto-clears on navigation and hides on Browse so there is only one search input), circular quick-controls/settings menu, and a floating bottom playback bar with a subtle scroll-fade vignette.
- **Spotify Pinned Albums & Playlists + Smooth Drag-to-Reorder:** Native Spotify pinned section on both **Home** and the top of **Library** (deduplicated below Pinned across **All**, **Playlists**, and **Albums** tabs), Library hover Pin/Unpin with automatic local fallback past Spotify's 4-pin cap, and smooth GPU-composited drag-to-reorder with an Apple-style neutral gray drop placeholder synced live across Home and Library.
- **Always-Visible `Save` / `Remove` Library Pills:** Solid green **`Save`** and red **`Remove`** rounded text pills directly in album and playlist detail action rows (before *Open in Spotify*), supporting saved albums, found playlists, and invited/collaborative playlists with instant optimistic sync and rollback.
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
GlassCanvasLauncher.diagnostics()
```
Returns OS, Spotify version, WebGL/codec, battery, active profile/engine, window-control, and launcher UI health JSON.

## Install / Apply (Spicetify CLI)
```powershell
spicetify config current_theme GlassCanvasLauncher color_scheme auto
spicetify config inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

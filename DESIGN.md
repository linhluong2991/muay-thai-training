# Site design - Muay Thai training log

A light, sleek, mobile-first web app that reads my training markdown files and turns them into a beautiful log. Interface in English (I'm learning English too); note content stays as written, including any Vietnamese words in brackets.

## Mood
Clean and calm, with a sporty energy. Mostly white space, soft lavender and lime glows, big confident numbers, rounded cards, pastel category colours. Built from the four Dribbble references:
- Soft lime + lavender gradient glow at the top of screens, fading into an off-white background
- White cards with large radius, almost no shadow
- Huge bold numerals for stats, with small grey labels underneath
- Horizontal day strip and a month calendar with filled circles for trained days
- Pastel-tinted category cards (lilac, mint, butter, peach)
- Floating pill-shaped bottom navigation in near-black
- Round 44px icon buttons with an arrow (↗) on cards
- One near-black "contrast" card per screen for emphasis

Light mode only. No dark mode.

## Design tokens

### Colour
| Token | Value | Use |
|---|---|---|
| `--bg` | `#F6F5FA` | Page background (lavender-tinted off-white) |
| `--surface` | `#FFFFFF` | Cards |
| `--ink` | `#121216` | Main text, dark contrast card, bottom nav |
| `--ink-2` | `#6B6A75` | Secondary text, labels |
| `--line` | `#ECEBF2` | Hairline borders, dividers |
| `--lavender` | `#7B6CF6` | Primary accent: active states, trained days, links |
| `--lavender-soft` | `#ECE8FF` | "Added by Pi Liang" panels, selected chips |
| `--lime` | `#D6F36B` | Second accent: highlights, today, "My notes" card |
| `--lime-soft` | `#F3FBD2` | Soft lime backgrounds |

Category tints (card backgrounds, text stays `--ink`):
| Category | Tint |
|---|---|
| Stance & movement | `#DCEFE4` mint |
| Punches | `#E8E2FF` lilac |
| Kicks | `#FFF1BF` butter |
| Knees | `#FFE2D6` peach |
| Elbows | `#DCEBFF` sky |
| Defence | `#F1E4FA` orchid |
| Clinch | `#E4F0F7` mist |
| Combos | `#F3FBD2` lime |

Header glow: two blurred radial gradients behind the top 280px. Lime at the top left, lavender at the top right, about 60% opacity, fading into `--bg`.

All text must meet WCAG AA contrast (4.5:1). If white on `--lavender` fails, darken the lavender used behind white text.

### Type
- Font: **Be Vietnam Pro** (Google Fonts, weights 400/500/600/700/800). Clean in English and still renders the Vietnamese words in my notes properly.
- Scale: display 48/800 (stats), h1 28/700, h2 20/700, h3 17/600, body 15/400 with 1.55 line-height, label 12/500 uppercase-free in `--ink-2`.
- Numbers use `font-variant-numeric: tabular-nums`.

### Shape and space
- Radius: cards 24px, inner panels 16px, chips and buttons fully round.
- Spacing scale 4/8/12/16/20/24/32. Page side padding 20px.
- Shadow: none by default. Floating nav only: `inset 0 1px 0 rgba(255,255,255,0.10), 0 10px 30px rgba(18,18,22,0.28)`.
- Icons: Lucide-style 1.75px stroke, inline SVG.
- Motion: 200ms ease-out on taps and accordions. Respect `prefers-reduced-motion`.

## Navigation
Floating near-black pill at the bottom with 6 tabs. The active tab is a lavender pill (`--lavender-strong`) with a white icon and label; inactive tabs are icons only in `rgba(255,255,255,0.78)`.

- **Position:** like Apple's apps (Fitness, Contacts), the bar sits over the home-indicator area: `bottom: max(16px, calc(env(safe-area-inset-bottom) - 13px))` = 21pt from the screen bottom on an iPhone with a 34pt home indicator; 16px in Safari and on desktop. Centred, `width: min(400px, 100% - 32px)`.
- **Size:** bar 64px tall; tabs 48px tall; the pill sits 8px from the bar's outer edge (7px padding + 1px border). Inactive tabs are 44px wide (11px padding + 22px icon), 2px apart. With 6 tabs the active label needs more room on phones, so up to 430px wide the inactive tabs are 40px wide (9px padding, still 48px tall), 1px apart, and the label is 13px; under 375px wide the bar is `100% - 16px`. That way "Techniques" (the longest label) fits at 360px. Safety net: if the active label still doesn't fit (e.g. large system text), the active pill shows its icon only.
- **Glass (15%):** `background: rgba(18,18,22,0.86)`, `backdrop-filter: blur(18px) saturate(160%)` (plus `-webkit-`), `border: 1px solid rgba(255,255,255,0.12)`, shadow `inset 0 1px 0 rgba(255,255,255,0.10), 0 10px 30px rgba(18,18,22,0.28)`. Content scrolling underneath shows as a soft blur. Where `backdrop-filter` isn't supported, the bar is solid `--ink`.

| Tab | Route |
|---|---|
| Home | `#/` |
| Sessions | `#/sessions` |
| Techniques | `#/techniques` |
| Pictures | `#/pictures` (image icon) |
| Drills | `#/drills` (dumbbell icon) |
| Words | `#/words` |

Session detail: `#/session/2026-10-09`. A single drill: `#/drills/<drill-id>` (the id is the drill name in lowercase with hyphens, e.g. `#/drills/elbow-wall-drill`) - opens the Drills screen scrolled to that drill with a lavender ring.

## Screens

### 1. Home
- Glow header. Small label "Muay Thai" and big title **"N days in"** ("1 day in" on the start date), counting calendar days from `startDate` to today with the start day as day 1. Subtitle: "Session X · Started <date>".
- "Day N" is reserved for session numbers (session cards, session detail, Words). Don't use it for the calendar-day count.
- **Stats row**, 3 big numerals: Sessions · This week · Techniques learned.
- **Week strip**: Mon-Sun chips for the current week. Trained days are filled lavender, today has a lime ring.
- **Latest session**: white card with Day badge, date, summary, technique chips, ↗ button. Opens the session.
- **Home drills** (right under Latest session): compact white card with a lime dumbbell circle, "N drills to practise" and how many are ticked today ("1 of 4 done today" / "None done yet today"), ↗ button. Opens `#/drills`. Hidden when there are no active drills.
- **Next time**: near-black card with the "Next time" bullets from the latest session, in white text.
- **Milestones** from `goals.md`: a progress line (done / total), then each milestone as a row with a check circle.

### 2. Sessions
- Month calendar ("October 2026" with ‹ ›). Trained days are filled lavender circles, today has a lime ring. Tapping a trained day opens that session.
- Below: session cards, newest first. Each shows a large "Day 1" + date, the summary, up to 4 technique chips (+N), and small icons when the session has My notes or New words.

### 3. Session detail
- Glow header: "Day 1", full date (e.g. "Friday, 9 October 2026"), and the Class line.
- Sticky chip bar that scrolls to each section: Lesson · Conditioning · Body · My notes · New words · Next time. Only show chips for sections that have content.
- **Lesson**: one accordion card per technique, tinted by category. Collapsed: number badge for punches (1-6) + name. Expanded:
  - **From class**: white inner panel - the coach's points.
  - **How it works**: `--lavender-soft` panel with a small "Added by Pi Liang" tag. The coach/Pi Liang difference must be obvious at a glance. (Pi Liang is the Project Claude that writes the notes; the site never says "Claude". Notes mark these parts `*(added by Pi Liang)*`; older notes with `*(added by Claude)*` still work.)
  - "Ask the coach" lines (marked with "-> **Ask the coach**" or "-> **Check with the coach**") get a small lime "Ask coach" tag.
- **Conditioning** and **Body**: simple white cards. Pi Liang's sub-part uses the same lavender panel.
- **My notes**: `--lime-soft` card with a quote mark. It's my own voice, so it should feel personal.
- **New words**: rows of "what I said -> **standard term**", with the note in small grey text below, then the **Example** line: a small "Example" label and the sentence in italics, with a lavender left rule (quote style). The standard term is bold with a lime highlighter where it appears in the sentence (case-insensitive; for "load / load up" style terms either part matches). Rows without an example just leave the line out.
- **Next time**: checklist-style rows.

### 4. Techniques
- **Status summary**: a 4-segment bar showing counts per status.
- Filter chips: All · Stance & movement · Punches · Kicks · Knees · Elbows · Defence · Clinch · Combos. Hide empty categories.
- 2-column grid of category-tinted cards: name, Thai term if any, status pill, and a 4-dot progress indicator (filled up to the current status).
- Tap a card -> bottom sheet with the technique's first picture at the top (if it has one; tap it for the full-screen view, with "1 of N pictures" when there are more), then the key cue, first taught and last updated dates, a "Home drill" link for each **active** drill that lists the technique, and links to every session that mentions the technique.

Status labels: Seen · Drilling · Clean on pads · Usable in sparring (same as the files).

### 5. Pictures
Reference pictures of the correct form, one place to look before training. Personal use: each picture links to the page it came from.
- Glow header: label "Library", title **"Pictures"**, subtitle "N of M techniques" + "Tap a picture to see it big".
- Grouped by the same sections as Techniques (Stance & movement, Punches, Kicks, Knees, Elbows, Defence, Clinch - empty sections hidden). Combos and general rows like "Punching basics" are left out.
- One category-tinted card per technique: number badge or icon, name, a light ↗ button that opens the technique's bottom sheet. Then the first picture full width on a white 16px panel (whole picture shown, max 420px tall), its caption (14/500) and a small "source" link (external-link icon + site name, `--lavender-ink`, opens in a new tab). Extra pictures sit below in a 2-column grid of square thumbnails, each with its caption and source.
- No pictures: a soft panel with an image icon and "No picture yet".
- **Full-screen view:** tap any picture. `--ink` background, technique name and "2 / 3" at the top, the close button (44px) top right, the picture as large as fits, then caption and source link (lime) at the bottom with ‹ › buttons when there are more. Swipe left/right or arrow keys to move, Escape or tapping the dark area to close. Opens over the bottom sheet too.

### 6. Drills
Home drills that fix what the coach corrects, from `drills.md`.
- Glow header: label "Practice", title **"Home drills"**, subtitle "N active drills · N fixed".
- **Round timer** card at the very top: mint (Stance tint) card, same shape as the Combo caller card, with a lime timer icon. Opens `#/timer`.
- **Combo caller** card under it (above Today): lilac (Punches tint) card with an ink circle and lime speaker icon, "Combo caller" + "A voice calls combos while you shadowbox", ↗. Opens `#/caller`. Hidden if there are no combos.
- **Today** (the near-black card): big "done / active" numeral with "done today", one dot per active drill under it (lime when ticked; the dots wrap onto more rows when there are many), and a short line of encouragement.
- Filter chips: **Active** (default) · Fixed · All, with counts. Empty Fixed view: "No fixed drills yet".
- One white card per drill:
  - Drill name (small, `--lavender-ink`), then the **Fixes** line as the headline (18/700).
  - Chips: the techniques (category-tinted; tap -> that technique's bottom sheet; "All punches" -> Techniques filtered to Punches) and the "Day N" it came from (`--lavender-soft`, tap -> the session). Chips are 32px tall with a 44px tap area.
  - **Coach's cue** in a `--lime-soft` callout with the same ink-and-lime dot as "From class" - it's the coach's words.
  - **Dose** line with a timer icon.
  - **How to do it** accordion (collapsed by default, 200ms like the lesson accordions), steps as a numbered list with ink circles and lime numbers.
  - Footer: "Practised N days" (or "Not practised yet") and "Done today" when ticked.
- **Done today:** a round 48px check button top-right on each Active drill. Grey outline when not done, lime fill with an ink check when done. Stored in `localStorage` (`muay-thai-log:drills-done`, a list of dates per drill), so it's per device and resets each day. "Practised N days" counts the stored dates. If storage is blocked, ticks still work until the page is closed.
- **Fixed** drills look calmer: outlined instead of white, no lime, a small mint "Fixed" badge instead of the check button.

### 7. Combo caller (`#/caller`, opened from the Drills tab; the Drills tab stays active)
A voice calls combos while Linh shadowboxes - like a coach on pads - so she throws combos as one movement. Punches are called as numbers, leg strikes as words: "one, two, knee", "teep, one, two".
- **Combos:** a combo's code is its strikes joined by "-": numbers 1-6 for punches, and the words `teep`, `knee`, `switch knee`, `kick`, `fake teep` (and `grab`, for the neck grab), e.g. `1-2`, `teep-1-2-knee`, `fake teep-kick`.
  - "All basics" = every table in `combos.md`, each read by header: Combo | Punches | Range (punch basics) and Combo | Strikes | Call | Range (teep and knee combos). The Call column is what the voice says.
  - "My combos" = the Combos table in `techniques.md`. A coach combo is split on "+": number parts are punches, and a part that is a teep, knee, kick or neck grab thrown by me becomes its word ("1-2 + right knee" -> `1-2-knee`, "Cross + right kick (2 + right kick)" -> `2-kick`, "1-2 + neck grab + right knee" -> `1-2-grab-knee`). If any part has no call word (a check, a step back, a dip, cutting the angle), only the leading punch numbers are called, as before ("1-2 + step back" -> `1-2`), or the row is left out if it has none. The strike names under the combo are the row's own words.
  - The pool is both, deduplicated by the code; mine are tagged "Mine" in All basics.
- **Setup:** glow header with a back button, "Combo caller". White card of segmented controls (ink pill = selected, 44px): Rounds 1-5 (default 3), Round length 1/2/3 min (2), Rest 30/60 s (30), Pace Slow/Medium/Fast (Medium) with "about N s between calls". Then a "My combos / All basics" segmented switch and a tickable list (number in 18/800, punch names small; lime check circle when on). Big lavender-strong "Start" button (64px), the total time under it, and small print. Settings are remembered in `localStorage` (`muay-thai-log:caller`).
- **Calls:** pace gap = Slow 5 s / Medium 3.5 s / Fast 2.5 s, + 0.6 s per strike beyond the second, where a teep, knee, switch knee or kick counts as 2 strikes (a fake teep or grab as 1) - so "teep, one, two, knee" (6) gets 2.4 s more than "one, two". First call 1.5 s after "Round N" has ended. Shuffle bag: every combo once per pass, never the same twice in a row.
- **Sound: Web Audio with recorded clips.** Linh's iPhone tests showed live speech glitching, and chained `<audio>` number clips starting late and unevenly (a combo broke up and ran into the next call). So:
  - **Every combo is one recorded phrase:** `audio/voice/combo-1-2-5-2.m4a` = "one, two, five, two" in one breath (macOS **Samantha**, 220 words per minute, silence trimmed); spaces in a code become "-" in the file name (`combo-fake-teep-kick.m4a`). `audio/make_audio.py` builds one file per combo from the Combos table in `techniques.md` and every table in `combos.md` (saying the Call column where there is one), plus `audio/voice/combos.json` (the list of codes the site reads). Re-run it when a combo is added. Also: `one ... six`, `teep`, `knee`, `switch-knee`, `kick`, `fake-teep`, `grab`, `round-one ... round-five`, `rest`, `done`, and `audio/sfx/bell`, `bell-end`, `clack`, `silence`.
  - **Decoded once, played on the audio clock.** Opening the caller fetches and decodes every clip (an OfflineAudioContext needs no tap). Each call starts exactly one combo buffer at a scheduled audio-clock time (queued 0.2 s ahead), so there are no per-clip start delays. **One voice at a time:** any voice still playing is stopped before the next starts.
  - **Timing:** the next call comes one pace gap after the **end** of the current call (Slow 5 s / Medium 3.5 s / Fast 2.5 s, + 0.6 s per punch beyond the second), using the real end on the audio clock. A call that would still be talking when the round ends isn't started. The round clock stays on real time. "Round N" 0.45 s after the bell, and the first combo 1.5 s after "Round N" has ended - all three scheduled on the audio clock; "Rest"/"Done" 0.9 s after the end bell; clacks 10 s before the end (mixed with the voice).
  - **Screen in sync:** the combo on screen changes when its voice starts (checked every frame against the audio clock), not when it's queued.
  - **Getting ready:** after the Start tap the button says "Getting ready..." until every sound the session needs (bells, round lines, rest/done, every selected combo) is decoded and the audio clock has moved past the warm-up buffer (at most 10 s; then it starts with fallbacks for anything missing). Only then does the first bell ring. A second tap can't start a second session, and a call never starts while another is playing. (Linh's iPhone doubled the first combo of each round when sound started too early.)
  - **Silent switch / iPhone:** inside the Start tap: `navigator.audioSession.type = 'playback'` where supported, the AudioContext is resumed and warmed up with a 0.3 s silent buffer, and a silent looping `<audio>` (`sfx/silence.m4a`) starts and keeps playing for the session so iPhone treats the page as media playback. It stops on Stop and after "Done".
  - **Fallbacks:** combo file missing -> its number and word clips are chained on the audio clock (60 ms apart); Web Audio missing or decoding failed -> the `<audio>` clip player (one combo file per call, same gap rule); clip can't play -> `speechSynthesis`. The on-screen combo is always the main cue.
  - **Debug view:** `#/caller?debug`, or long-press the round label on the live screen: a small monospace log under the combo - player (webaudio / media), buffers decoded, silent loop on/off, and per call: scheduled start, shown on screen, length, end, gap after it, player. Plus, for the first call of each round (last 3 rounds): when "Round N" played, the scheduled and actual start of the first combo, the player and how many sources it started. Linh can screenshot it if timing is off.
- **Live screen** (full screen, nav hidden): `--ink` background. "Round 2 / 3" top left, big countdown (56px) top right - it turns lime in the last 10 s - and a lime progress bar. The current combo in huge lime type, written the way it's called: punches as "1-2", words apart ("1-2 knee", "teep 1-2"). Sized to its length (about 170px for "1-2", 72px for "1-6-3-2" at 360px; letters count as 0.88 of a digit's width). A call longer than 7 characters goes on two lines, split between strikes and never inside "switch knee" (max 120px): "teep / 1-2 knee" 68px, "1-2 / switch knee" 52px at 360px. A short pop on each call, strike names under it. The setup list shows the same one-line form ("teep 1-2 knee"). Large Pause/Resume (lime) and Stop (outline) buttons, 64px. A "Paused" pill when paused.
- **Rest:** the whole screen turns calm `--lavender-soft` with ink text: "Rest", the countdown, and "next: round N of M".
- **Screen Wake Lock** keeps the screen on while running; if it isn't available, a small hint "Keep your screen on" shows.
- **Finish:** "Done" with Rounds and Combos called numerals, a lime "Mark Combo shadowboxing done today" button (only if that drill is Active and not ticked yet - uses the same done-today storage), "Go again" and "Back to drills". Leaving the screen stops the caller.

### 8. Round timer (`#/timer`, opened from the Drills tab; the Drills tab stays active)
The coach's countdown: work, Boong, rest, Boong, next one. Shares the Combo caller's setup card, live screen, audio session and wake lock.
- **Setup:** Stations / Plank switch; each remembers its own numbers (`localStorage`, `muay-thai-log:timer`). A - / + stepper for how many (1-20), Each station (or Hold) on two scrolling wheels - minutes 0-10 on the left, seconds 00-55 in steps of 5 on the right, the chosen row in an ink band with lime numbers, 0:00 turns to 0:05 - Rest between 15 / 30 / 60 s, Count 3-2-1 On / Off. Defaults: 6 stations of 1 min with 30 s rest; 3 planks of 1 min with 15 s rest. Start shows above the tab bar at 390 x 844. Total time under it (without the get-ready time).
- **Order:** 10 s "Get ready", then work and rest in turn, no rest after the last one.
- **Live screen:** the time in digits as wide as the phone (up to 40% of the height when it lies on its side), "Hold" / "Work" / "Rest" above, what comes next below, "Station 2 / 6" top left, total time left top right. Get ready: `--ink` with white digits. Work: `--ink` with lime digits. Rest: `--lavender-soft`. A pop on 3, 2, 1. Pause / Resume and Stop.
- **Sound:** `audio/sfx/gong.m4a` (the "Boong": a real boxing ring bell, three quick hits, cut from a recording Linh chose) at every change, `gong-end.m4a` (the same bell twice) then "Done" at the end. The voice says "three, two, one" before each change (existing clips). Both are cut from the recording, not made by `audio/make_audio.py`.
- **Timing:** one timeline for the whole session, read from the wall clock, so a slowed tab catches up instead of falling behind. Sounds are queued on the audio clock up to 1.5 s ahead; one that would be more than 0.7 s late is dropped. The screen must stay on: a locked phone can stop the sound.
- **Finish:** "Done" with the count and the work time, "Go again" and "Change times".

### 9. Words
- Search field ("Search words...").
- All New words rows from every session, deduplicated by standard term, sorted A-Z. Each row: standard term (bold), what I said, note, the Example line (same style as Session detail), and the "Day N" where it first appeared.
- Search matches what I said, the standard term, the note and the example.
- Toggle "Flashcards": one card at a time. The front shows what I said, tap to reveal the standard term, its note and the example sentence.

## Data (no build step)
- The markdown files are the source of truth. The site fetches and parses them in the browser.
- `data/sessions.json` lists sessions (GitHub Pages can't list folders). Pi Liang adds a row each time a session is logged.
- Parse `sessions/*.md` by headings: `##` = section, `###` = technique, `**From class**` / `**How it works**` = the two parts, markdown tables for New words.
- Parse `techniques.md` tables (category = `##` heading) and `goals.md` checkboxes.
- Parse `combos.md` for the Combo caller: each table separately, by header (Combo | Punches | Range; Combo | Strikes | Call | Range).
- `data/pictures.json` lists the reference pictures: an object keyed by the exact technique name from `techniques.md`, each value a list of `{ "file": "images/techniques/<name>-1.jpg", "page": "<web page it came from>", "caption": "<what to look at>" }` (optional `width`/`height` in pixels avoid jumps while loading; optional `credit`, e.g. "Author, CC BY-SA 4.0", is shown next to the source link - required for Creative Commons pictures). The first picture is the one shown in the technique sheet. Pictures live in `images/techniques/` as compressed jpg, max 1200px wide. If a name changes in `techniques.md`, rename its key here too.
- Parse `drills.md`: each `##` is a drill; the `- **Label:**` bullets are read by label (Fixes, Coach's cue, Technique, From, Status, Dose, How + numbered list), so order doesn't matter and missing fields are skipped. Technique names match `techniques.md` rows; "all punches" (all + a category) means every technique in that category.
- Render markdown with a pinned CDN version of `marked`. Escape everything else.
- If a file fails to load or parse, show a friendly empty state ("Nothing here yet") and never a blank page.

## Layout
- Designed at 390px wide, works from 360px.
- On tablet and desktop: a centred app column, max 480px, on the `--bg` background. Nothing else changes.
- Tap targets at least 44px. No horizontal scroll except the week strip and the chip bar.

## Privacy
GitHub Pages sites are public. Don't show my name anywhere on the site.

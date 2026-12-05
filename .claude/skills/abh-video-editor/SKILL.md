---
name: abh-video-editor
description: Make luxury promo videos for ABH Real Estate (אביאל בן הרוש) — 3D device mockups of abhrealestate.co.il, Hebrew kinetic typography synced to a beat, match cuts, a cinematic finish and a synthesized dramatic score. Use when asked for an ABH video, reel, story/status clip, property promo, or to update/re-render the existing promo (new text, new voiceover, new property, new music).
---

# ABH video editor

Marketing/copy decisions (what to say, hooks, CTA, weekly rotation) come from the `abh-status-marketing` skill — use it first.

Everything lives in `video-studio/`. One deterministic pipeline: **timeline → music → frames → finish**.
Every animation, word landing and drum hit reads the same `timeline.json`, so sync is exact to the frame.

## BEFORE EVERY VIDEO (Aviel's rule)
1. Open the Drive folder **"הדרכה לעיצוב מדיה לקלוד"** (inside "Abh נדל''ן תיווך") and apply its tips to the video at hand. Summary of what it says (re-check the folder for additions):
   - Pick the type first: motion graphics (no camera) / camera video (his footage + effects, zooms, captions) / cinematic (motion graphics + realistic clips) / mockup (site on 3D devices) / avatar.
   - Prompt/brief structure: type → message, goal and audience in one line → magic phrases → voiceover/music → **script for approval before production**.
   - 8 magic phrases: kinetic typography, technical drawing, 3D elements, continuous camera, cinematic finish, match cut, synced to the beat (drop on the key moment), "go all the way".
   - Never start on an empty/black frame — frame 1 is the WhatsApp/status preview image.
   - Render a quick low-quality preview first; final high quality only after approval.
   - Clean up temporary files (frames, stills) after every video.
2. **Music must be different in every video** — never reuse the same score. Change BPM, key, root progression, drum pattern, instrumentation and seed in `audio/music.py` (or a new variant) per video, matched to the mood.
3. Voice: Aviel's own recordings get the studio chain below; the TTS voice was rejected.

## Aviel's voice — studio chain
Feedback: version 1 (added reverb + pitch-down + heavy ducking) sounded "like a bathroom" and the voice was far too loud over the music. Rules now:
- NO added reverb/echo, no pitch shifting. His room already has reverb — reduce it (gate the tails), never add.
- `voice_dry`: mono 48k → adeclick → highpass 90 → afftdn → agate (shortens room tails) → EQ (-2 @260, -4.5 @470 boxiness, -1 @1k, +2 @3k) → low-shelf +3.5 @110 (his "a bit more bass") → deesser → gentle compressor 2.5:1 → two-pass loudnorm -16 LUFS.
- Mix (finish.sh): music stays strong (volume 0.85, gentle sidechain 3.5:1), voice weight 1.25 → voice ≈ +10 dB over music in the speech band, full-band level almost unchanged.
- Placing his take on the video: `python3 -I audio/place_voice.py dry` (DTW word alignment against a reference reading + his real pauses).
- If it still sounds roomy, the real fix is re-recording: inside a closet full of clothes or a parked car, phone a hand's width from the mouth.

## APPROVED TEMPLATE — start every new ABH video from this
"ABH website promo v2": 45s, 1080×1920 (status/story), dark product-film look, **dramatic synthesized score (braams, taiko, sub-bass, riser, drop) and NO narration**.
Kinetic captions carry the message and land on the beat. Running the pipeline with defaults reproduces it exactly:
```bash
cd video-studio
python3 -I audio/music.py timeline.json build/music.wav
node render/render.js frames --workers 3 --sub 2     # ~35 min on 4 cores
./finish.sh                                          # no argument = music only
```
Outputs: `build/ABH_promo_status.mp4` (master) and `build/ABH_promo_whatsapp.mp4` (~15MB).
Narration status: Aviel rejected the TTS voice ("not appealing"). Do NOT add a voiceover unless he asks; if he does, prefer his own recording or a licensed premium voice.

## The look (approved direction: "dark product film")
Aviel's reference: a matte black phone standing on a dark rock, black sand, ONE soft diagonal light beam from the top-right, near-monochrome. Luxury = restraint.
- Set: procedural black-sand dunes, a rugged rock pedestal (wide flat slab for multi-device shots), scattered stones, dust in the beam, fog to black.
- Light: one shadow-casting key from above-right, a faint front fill, a thin warm edge light. Beam = soft diagonal band behind the canvas (`#beam`). The site screens are the main source of color.
- Devices are matte black titanium (not shiny gold). No gold glitter, no gold lines, no white flashes except a soft one on the drop.
- Type is BIG (170–230px for key lines) and elegant: Frank Ruhl Libre 700 white, champagne gold (`#f3e7c9 → #d8bb7c → #9c7a3c`) only on the key word. Heebo 300 for small lead-in lines. Lines auto-fit to 960px.
- Camera: slow, heavy, continuous; dives into a screen for match cuts. Minimal shake.

## Brand rules (never break)
- Palette: mostly black and charcoal; champagne gold is an accent only.
- No brush strokes, no emoji, no clutter.
- One message per moment. Let big shots breathe. Motion is smooth and continuous; cuts only on beats.
- Audience is the Haredi/Jerusalem–Beitar Illit market: people on screen = only Aviel himself; the property is the hero. Keep an a-cappella/no-music version possible (score is separable from VO).
- Status/Story safe area: keep text between y≈250 and y≈1600 of the 1080×1920 frame.
- Before publishing, read every Hebrew word on a still frame. AI-made flyers in the Drive folder contain typos ("רק_ אצלנו", "חיבור ▲") — never use those images.
- Phone/WhatsApp: 053-493-9277 · site: abhrealestate.co.il.

## Property status video (15s) — fast template (~10–15 min per apartment)
One folder per property: `video-studio/property/<id>/` with `photos/`, `src/` (Aviel's walkthrough video), `clips/`, `spec.js` (shots + captions), `timeline.json` (120 BPM, 15s).
Client media (photos/src/clips) stays OUT of git (private homes) — fetch it from the property's Drive folder each time.
Example spec: `property/rav-shach/` (HaRav Shach, Beitar Illit, 4 rooms, garden, 3,100,000 ₪, exclusive).
- Best shots first (view/hero), then living room, rooms, yard; skip bathrooms/storage/clutter and any frame with people or family photos.
- ALWAYS `GRADE=bright` for camera footage (Aviel: HaRav Shach v1 looked too dark). Check stills: rooms must read bright and airy.
- Cut on every beat; photos get Ken Burns, every cut a punch-in; captions in a frosted band at y≈1000 (also hides text burned into Aviel's edits, e.g. "This.").
- Structure: hook (view + "דירת גן") → 5–6 feature shots, one word-pair each → build → drop "בבלעדיות" → price → logo + WhatsApp.
```bash
cd video-studio; B=property/<id>/build
ffmpeg -ss 5.6 -t 2 -i property/<id>/src/walk.mp4 -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.6" -q:v 3 property/<id>/clips/living/%04d.jpg
python3 -I audio/music.py property/<id>/timeline.json $B/music.wav
node render/render.js frames --workers 3 --sub 2 --page "render/property.html?p=<id>" --tl property/<id>/timeline.json --out $B/frames   # ~2 min
GRADE=bright FRAMES=$B/frames TLJ=property/<id>/timeline.json MUSIC=$B/music.wav OUT=$B/<id>_master.mp4 OUTW=$B/<id>_status.mp4 ./finish.sh
```

## Pure motion graphics (no footage) — fast engine (~4 min render for 60s)
`render/motion.html?m=<id>` + `motion/<id>/scene.js` (CAPTIONS + SCENE.build/update with SVG line-art) + `motion/<id>/timeline.json`.
Example: `motion/exclusivity/` — 59s "why exclusivity" explainer (hook → belief → 10 ads/10 prices → cost → turn "בלעדיות" → 6 benefits checklist → ABH → CTA).
Music for explainers: `audio/music_cine.py` (piano + strings + pulse, minor→major turn; pass a different seed / BPM / progression per video).
```bash
B=motion/<id>/build; python3 -I audio/music_cine.py motion/<id>/timeline.json $B/music.wav <seed>
node render/render.js frames --workers 3 --sub 2 --page "render/motion.html?m=<id>" --tl motion/<id>/timeline.json --out $B/frames
GRADE=dark FRAMES=$B/frames TLJ=motion/<id>/timeline.json MUSIC=$B/music.wav OUT=$B/<id>_master.mp4 OUTW=$B/<id>_status.mp4 ./finish.sh
```
Layout lesson: fill the frame — when there is no graphic under the text, move text blocks to the vertical middle and enlarge them.
WhatsApp version is auto-sized to ~15MB (<16MB) from the duration.

## FAST REVISIONS (Aviel: a small fix must not take an hour)
- Re-render ONLY the changed seconds: delete just those frames and run `render.js frames --from A --to B` (existing frames are skipped).
- Revisions go out with a quick encode (preset veryfast) as a preview; the full cinematic finish runs once, after approval.
- Check a still of the fix BEFORE rendering; batch all fixes into one round.
- Anything expected to take more than 10 minutes: tell Aviel up front, in one short line, roughly how long and why.

## TWO AGENTS — never mix them up
- Default end card = Aviel: אביאל בן הרוש · WhatsApp 053-493-9277.
- Yossi version only when asked: render with `?agent=yossi` (יוסי קליין · 052-857-8901). AGENTS map lives at the top of render/captions.js and motion/exclusivity2/scene.js.
- File names always carry the agent: *_aviel_status.mp4 / *_yossi_status.mp4.
- Example property-plan video: `motion/rav-shach-potential/` (stylized plan, 4 value-add options, cross-section; disclaimer "להמחשה בלבד · בכפוף להיתרים ואישורים").

## Sound design instead of music (Aviel is tired of melodies)
`audio/sfx_design.py` — no notes: pencil-on-paper while lines draw, ruler clicks on labels, whooshes on cuts, deep soft hits, low room tone, optional heartbeat pulse. Events live in the timeline JSON under `"sfx"`. Prefer this for plans/technical videos; if music is used, it must differ from every previous video.
Plans: trace the client's REAL drawing (rooms, entrance, storage, yard) — never a generic layout. Ask where a feature sits if the drawing doesn't show it.

## Files
| File | Role |
|---|---|
| `timeline.json` | BPM (100 → beat 0.6s), fps, duration, hook/drop/outro hit times, match-cut times |
| `render/captions.js` | Kinetic typography: every word with its landing time `t`, enter/exit style, line position |
| `render/main.js` | Three.js set (terrain, rocks, devices, lights, dust), per-scene layout + camera tracks, screen textures with beat-stepped scrolling, SVG stopwatch and seal→stamp match cut, kinetic type engine, logo build |
| `audio/music.py` | Synthesized trailer score (braams, taiko, sub booms, ostinato, riser, drop) placed on the same grid |
| `capture/capture.js` | Records the live site at phone/tablet/laptop sizes (needs network access to the site + its backend host) |
| `render/render.js` | Headless renderer: `stills` for QA, `frames` for the final (parallel workers, sub-frame motion blur) |
| `finish.sh` | Motion-blur merge, bloom, grade, chromatic aberration, vignette, grain; audio master to -14 LUFS; H.264 |

## Commands
```bash
cd video-studio
npm install                                   # three + fonts (first time)
node capture/capture.js && python3 -I capture/prep_textures.py   # only when the site changed
python3 -I audio/music.py timeline.json build/music.wav
node render/render.js stills 0.9,10.2,18.5,33.7,43.5      # QA frames -> build/stills
python3 -I render/sheet.py build/sheet.jpg build/stills/*.jpg
node render/render.js frames --workers 3 --sub 2          # ~35 min; add --vo to time captions to the voiceover
./finish.sh                                               # music only (approved). With VO: ./finish.sh build/vo/voiceover.wav
```

## Optional voiceover (NOT approved — off by default; Microsoft neural TTS he-IL-AvriNeural)
`python3 -I audio/vo.py` synthesizes each phrase (needs `speech.platform.bing.com` in the environment's allowed domains; goes through the HTTPS proxy),
starts every phrase exactly on its anchor beat, writes `build/vo/voiceover.wav` and `render/vo_times.json` (time of every spoken word).
Render with `--vo`: caption words with `vo: 'phrase.index'` land on the spoken word; words marked `musicOnly` are dropped. Edit text/anchors in `PHRASES`; avoid phrases overlapping the next anchor.
`./finish.sh build/vo/voiceover.wav` ducks the score under the voice (voice ≈ +10 dB over music in the speech band).
Note: this TTS is for drafts/organic posts; for paid ads prefer Aviel's own recording or a licensed voice.

## Adding Aviel's own recording instead
1. Put the take in `build/voiceover.wav` (48 kHz). Clean with ffmpeg `afftdn`, `highpass=80` if recorded on a phone.
2. Find each word's start time (listen/waveform, or forced alignment) and set the matching `t` in `captions.js`.
   Keep big words on the grid: nudge the VO clip, not the word, so landings stay on beats (multiples of 0.6s).
3. Re-render frames for the changed range only (`--from/--to`; existing frames are skipped unless deleted), then `./finish.sh build/voiceover.wav` — the score ducks under the voice automatically.

## Making a new video from this one
- New property: capture its page, add textures, swap the device screen textures and caption text; keep the structure hook → problem → reveal → features → drop → CTA.
- Changing length/tempo: edit `timeline.json`, regenerate music, then shift caption `t` values and track keyframes (they are absolute seconds).
- The "magic phrases" this engine implements: continuous camera (one-shot), 3D elements, synced to the beat with the drop on the key line, kinetic typography (fly → stretch → squash → spring), match cut through a morphing shape, cinematic finish (grain, glow, vignette, motion blur).

## QA checklist before sending
- Stills at every scene: no clipped devices/text, Hebrew correct, nothing under the Instagram/WhatsApp UI zones.
- No device visible when it should be off-screen (keyframe tracks interpolate — hold positions before re-entry).
- Outgoing caption is gone before the next one enters in the same area.
- `ffmpeg -af ebur128` on the output: about -14 LUFS, true peak ≤ -1.5 dB.

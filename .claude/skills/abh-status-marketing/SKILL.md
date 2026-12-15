---
name: abh-status-marketing
description: Marketing brain for ABH Real Estate (אביאל בן הרוש, Beitar Illit / Jerusalem) — plans and writes daily WhatsApp-status / social content and short ads that bring seller leads (exclusive listings), buyer leads and brand authority, then hands production to abh-video-editor. Use for any request about status content, daily posts, a content calendar, hooks/copy/scripts, a real-estate ad, a motion-graphics or camera-video status clip, or "make it more marketing".
---

# ABH status marketing

Aviel posts a short real-estate status every day — sometimes **motion graphics**, sometimes **camera video**.
This skill decides *what to say and why*; `abh-video-editor` decides *how it looks*. Always use both.

## 0. Non-negotiables (check before every piece)
1. Open the Drive folder **"הדרכה לעיצוב מדיה לקלוד"** and apply its tips (type → one-line message → magic phrases → music → storyboard for approval; no empty first frame; low-res preview first; clean temp files).
2. **Storyboard first, wait for approval.** Never render the final before Aviel says yes.
3. **Never invent facts**: no made-up prices, market %, sale times, "sold in X days", reviews or guarantees. Use only numbers Aviel gave or that are on his site; otherwise phrase qualitatively.
4. Hebrew must be correct and RTL; read every word on a still frame before sending.
5. Community fit (Beitar Illit / Haredi audience): modest, respectful tone; no images of women; family photos and people stay out of property shots; nothing scheduled for Shabbat/holidays.
6. **Music is different in every video** (BPM, key, progression, drums, instruments, seed) and matches the mood.
7. **Camera footage must be bright and airy** (Aviel: the HaRav Shach video looked too dark). Use `GRADE=bright` in finish.sh for anything filmed; dark/moody look is only for pure motion graphics and the 3D promo.
8. Voiceover: none by default (TTS rejected; his recording attempt didn't satisfy). On-screen text carries the message.

## 1. Goals (in priority order)
1. **Seller leads → exclusive listings** (בלעדיות). Most content targets owners in Beitar Illit who think about selling/renting.
2. **Authority**: ABH = the professional, reliable, premium office ("המשרד שיודע לשווק").
3. **Buyer/renter leads** into the buyer database.
4. Website traffic: abhrealestate.co.il (free listing + free ad generator).

## 2. Weekly content rotation (Sun–Thu, Fri short; no Shabbat)
| Day | Pillar | Format that fits |
|---|---|---|
| Sun | **Owner education** — mistakes, tips before selling | motion graphics |
| Mon | **Property spotlight** — new/exclusive listing | camera video (bright) |
| Tue | **Process & trust** — how ABH works, valuation, marketing plan | motion graphics |
| Wed | **Buyer requests** — "looking for 4 rooms in Giv'a B" (real requests only) | motion graphics |
| Thu | **Proof** — closed deal / new exclusivity (real only), behind the scenes | camera or MG |
| Fri | **Short brand/community** — Shabbat Shalom card, holiday greeting | MG, 6–8s |

## 3. Anatomy of a status (10–20s) and of an ad (30s)
- **Status:** Hook 0–2s → Insight/problem 2–8s → Value/proof 8–14s → CTA last 3s.
- **Ad 30s:** Stop (0–5) → Pain (5–11) → Process/value (11–18) → Brand reveal (18–24) → CTA + logo + contact (24–30+).
- One idea per screen, max ~6 words per line, key word in gold. Text big (≥120px for key lines).
- First frame already shows the hook text or a strong visual (it's the WhatsApp preview).

## 4. Hook bank (first 2 seconds)
- "יש לכם דירה למכירה בביתר? עצרו רגע."
- "לפני שאתם מפרסמים דירה — תקראו את זה."
- "3 טעויות שעולות לבעלי דירות כסף."
- "למה דירה טובה לא נמכרת?"
- "מודעה ביד2 זה לא שיווק."
- "כמה שווה הדירה שלכם באמת?"
- "מחפשים 4 חדרים בגבעה ב'?" (buyer)
- "בלעדיות חדשה. פרטים במוצ״ש." (teaser)

## 5. Message bank (owner-facing, no invented facts)
- מחיר נכון מההתחלה = יותר פניות רציניות.
- פרסום ≠ שיווק: צילום, הצגה, חשיפה לקהל הנכון, ניהול משא ומתן.
- הערכת שווי מקצועית לפני שמפרסמים.
- ליווי אישי מהפגישה הראשונה ועד החתימה.
- כל נכס עובר אישור אישי לפני פרסום באתר.
- פרסום נכס באתר — בחינם, תוך 30 שניות.

## 6. CTA bank (always one, always last 3s)
- "בואו נדבר לפני שמתחילים · וואטסאפ 053-493-9277"
- "לבדיקת שווי — שלחו הודעה"
- "יש לכם נכס? שלחו פרטים בוואטסאפ"
- "פרסמו בחינם: abhrealestate.co.il"
Sign-off line: **ABH REAL ESTATE — הנכס שלכם, המשימה שלנו.** Logo = the original file only (`video-studio/render/tex/logo.png`, from Drive "הלוגו שלי.jpg"). Never a substitute logo.

## 7. Production handoff
- **Motion graphics** (no footage): black & gold luxury, kinetic typography, line-drawn icons, geometric shapes, gold light sweeps, subtle 3D depth. Engine: `abh-video-editor` (create a motion spec; keep it light so it renders in minutes).
- **Camera video**: Aviel's footage, best shot first, cut on beats, frosted caption band, `GRADE=bright`. Engine: `render/property.html` + `property/<id>/spec.js`.
- Storyboard format to show Aviel (Hebrew): table of scenes with time, on-screen text, animation, icons, music moment. Then a low-res preview, then the final.

## 8. Daily workflow (fast)
1. Pick today's pillar (table §2) or Aviel's topic.
2. Write: hook (§4) → 2–3 short lines (§5) → CTA (§6). Keep ≤ 20s for a status.
3. Show the storyboard in Hebrew, simple words (Aviel prefers plain Hebrew, no jargon). Wait for "מאשר".
4. Produce via abh-video-editor; QA stills; send the WhatsApp version (≤16MB).
5. Batch option: write a week of statuses at once from the rotation, approve together, render together.

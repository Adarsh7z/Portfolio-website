---
name: Adarsh Reddy, portfolio
description: An ink-and-paper monograph for a BBA graduate in Digital Technologies, read by admissions teams.
colors:
  paper: "#e9e9e5"
  paper-2: "#deded8"
  ink: "#121211"
  text: "#2b2b28"
  muted: "#5b5b55"
  paper-dark: "#121211"
  paper-2-dark: "#1b1b19"
  ink-dark: "#ecece6"
  text-dark: "#d6d6cf"
  muted-dark: "#9d9d95"
typography:
  name:
    fontFamily: "Meshed Display, Georgia, serif"
    fontSize: "clamp(84px, 17.5vw, 300px)"
    fontWeight: 300
    lineHeight: 0.84
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Absans, Geist, system-ui, sans-serif"
    fontSize: "clamp(46px, 6.4vw, 96px)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  figure:
    fontFamily: "Meshed Display, Georgia, serif"
    fontSize: "clamp(104px, 13.5vw, 230px)"
    fontWeight: 300
    lineHeight: 0.8
    letterSpacing: "-0.025em"
  label:
    fontFamily: "Absans, Geist, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.12em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
rounded:
  none: "0px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  section: "clamp(80px, 9.5vh, 140px)"
  row: "14px"
components:
  pill:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "46px"
  pill-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  pill-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "46px"
  menu-button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "48px"
---

# Design System: Adarsh Reddy, portfolio

## Overview

An ink-and-paper monograph. The page is one warm-grey sheet with near-black ink: one uppercase grotesk (Absans) for every heading and label, Meshed Display Light for the name and the grade figures, Geist for reading. There are no cards and no tints beyond the paper's second shade; hairlines, scale and white space do the structuring.

The motion is the ink. A live fluid field (WebGL stable fluids) sits behind the name in the hero and behind the close, stirred by the pointer. The work gallery turns from one site to the next through a noisy ink edge. Between them, two scroll moments carry the story: the two programmes abroad walk sideways, and the portfolio showcase holds while its four sites turn (its picture opens the site on show). Everything else is still.

Light is the default, picked for daytime reading by admissions staff; a Dark switch inverts paper and ink. A Motion switch stops every moving part and lays the pinned moments out as plain lists. The Clinic Desk case study uses the same paper, ink, rules and type as every other section; its app screenshots are the only other colour on the page.

## Colors

### Primary
- **Ink** `#121211` (dark theme `#ECECE6`): all type that matters, rules at full strength, the solid pill, the cursor, the fluid dye.

### Neutral
- **Paper** `#E9E9E5` (dark `#121211`): the page.
- **Paper 2** `#DEDED8` (dark `#1B1B19`): image wells, the job-row hover fill, the certificate frame.
- **Text** `#2B2B28` (dark `#D6D6CF`): reading copy.
- **Muted** `#5B5B55` (dark `#9D9D95`): labels, dates, secondary lines; 5.6:1 on paper.
- **Lines**: ink at 16% for row rules, 34% for section rules and pill outlines.

### Named Rules
- **One ink.** No accent colour on the page itself. Colour enters only through photographs, screenshots and the real tool icons on hover.

## Typography

### Hierarchy
- **Name**: Meshed Display Light, up to 300px, two lines, the second pushed to the right edge. Used for "Adarsh Reddy" only.
- **Display**: Absans uppercase, 46 to 96px, tracking -0.03em, line-height 0.9. Section headings, "Clinic Desk" included, set in one to three lines that rise once into view.
- **Figures**: Meshed Display Light, up to 230px, tabular, counting up once.
- **Item titles**: Absans uppercase, 16 to 42px (jobs, programmes, certificates, tools).
- **Label**: Absans 12px uppercase, +0.12em. Dates, field names, button text, navigation.
- **Body**: Geist 16.5 to 19px (descriptions 17 to 17.5px, leads 18 to 21px), line-height 1.6, measure under 60ch. Geist Mono only in the Clinic Desk terminal and inline code.

### Named Rules
- **No eyebrows.** A label never sits above a heading as decoration; labels name data (a date, a field).

## Layout

A single column of full-width chapters on a gutter of 20 to 56px, content capped at 1440px. Section heads are a two-column split: the display heading left, a short lead bottom-right. Lists are hairline rows, never cards. Pinned moments: the programmes track (sideways, about three screens), the showcase (one screen per site). Below 900px, or with Motion off, the pinned moments become stacked lists and the header becomes a fixed Menu pill that opens a full-screen menu.

Breakpoints: 1100 (switch labels hide), 900 (stacking, pins off, certificate thumbnails inline), 520 (one-column pills, display at 10vw).

## Elevation & Depth

Flat. The only shadows are a soft lift under the Menu pill (`0 10px 30px rgba(0,0,0,.08)` plus a hairline ring) and under certificate images (`0 18px 40px rgba(0,0,0,.14)`).

## Shapes

Square corners everywhere except the pill: buttons, the Menu control and the switches are fully rounded. Photographs and screenshots sit square in their wells.

## Components

### Buttons
- **Pill**: 46px tall, hairline outline at 34% ink, label type. Hover fills with ink and turns the text paper; press scales to 0.965. Arrows nudge on hover.
- **Pill solid**: ink fill; hover empties it.
- **Pill ghost**: text only with an arrow, for secondary links ("Read the case study").

### Navigation
- Top-left stacked name; top-right links with a letter roll (each letter slides up, its twin follows at 16ms steps) and the Motion and Dark switches. After 60% of a screen, or below 900px, a fixed Menu pill takes over; the menu is a full-screen dialog with big uppercase links, a focus trap and Escape to close.

### Switches
- 32 by 18px track in current colour, knob slides 14px; filled when on. Driven by `html[data-motion]` and `html[data-theme]`.

### Rows
- The capstone, tools, jobs, certificates and contact lines share one form: a hairline above, label-type meta, an Absans title. Job rows fill with Paper 2 from the bottom on hover; tool rows shift right and their icons take colour.
- The final-year capstone is one closed row under the CGPA (title, a muted one-line summary, View with a plus). A click slides the project open (grid rows 0fr to 1fr, the plus turns to a minus); shut, the panel is inert. The Clinic Desk tools list carries the same grey-until-hover logos as the toolkit.

### Ink field (signature)
- A WebGL fluid in ink colour over the paper, seeded with strokes on load, stirred by pointer movement, a drop on click, a drift splat when idle. Pauses off screen and with Motion off; a still blurred-blob fallback when WebGL is missing.

### Work gallery (signature)
- A held stage: heading and count top, title and actions left, a 16:10 frame right that turns through an ink edge, tab bars along the bottom that fill with scroll.

## Do's and Don'ts

### Do:
- Keep every heading Absans uppercase and every reading line Geist.
- Let scale and hairlines do the structure.
- Give every moving thing a still state under Motion off.

### Don't:
- Don't add cards, tinted panels or an accent colour.
- Don't put a label above a heading.
- Don't use Meshed for anything but the name, the Clinic Desk title and the figures.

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
  title:
    fontFamily: "Absans, Geist, system-ui, sans-serif"
    fontSize: "clamp(44px, min(11.6vw, 25vh), 280px)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Absans, Geist, system-ui, sans-serif"
    fontSize: "clamp(46px, 6.4vw, 96px)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  figure:
    fontFamily: "Meshed Display, Georgia, serif"
    fontSize: "clamp(112px, min(21vw, 38vh), 360px)"
    fontWeight: 300
    lineHeight: 0.8
    letterSpacing: "-0.025em"
  label:
    fontFamily: "Absans, Geist, system-ui, sans-serif"
    fontSize: "clamp(13.5px, 0.75vw, 14.5px)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.12em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(20px, 1.15vw, 22px)"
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

An ink-and-paper monograph. The page is one warm-grey sheet with near-black ink: one uppercase grotesk (Absans) for every heading and label, Meshed Display Light for the grade figures, Geist for reading. There are no cards and no tints beyond the paper's second shade; hairlines, scale and white space do the structuring.

The motion is one ink, from the first screen to the last. His titles soak into the paper as wet ink and a brush stroke bends their letters; every five to six seconds water lifts one off the sheet while the next soaks in behind it. The portrait and the programme photographs develop inside spreading ink. Headings and figures soak in on the way down, one certificate or showcase site bleeds into the next, a job row fills with ink from the pointer, the menu and the Dark switch flood the page, and on the last screen the strokes gather to "Get in touch." and dry away. Ink is the only effect: anything that moves is ink arriving, being pushed, or drying. Two scroll moments still carry the story: the programmes abroad walk sideways, and the showcase holds while its four sites turn.

Light is the default for every first visit, whatever the computer's own setting, picked for daytime reading by admissions staff; a Dark switch inverts paper and ink. A Motion switch stops every moving part and lays the pinned moments out as plain lists. The Clinic Desk case study uses the same paper, ink, rules and type as every other section; its app screenshots are the only other colour on the page.

## Colors

### Primary
- **Ink** `#121211` (dark theme `#ECECE6`): all type that matters, rules at full strength, the solid pill, the cursor, the fluid dye.

### Neutral
- **Paper** `#E9E9E5` (dark `#121211`): the page.
- **Paper 2** `#DEDED8` (dark `#1B1B19`): image wells and the certificate frame.
- **Text** `#2B2B28` (dark `#D6D6CF`): reading copy.
- **Muted** `#5B5B55` (dark `#9D9D95`): labels, dates, secondary lines; 5.6:1 on paper.
- **Lines**: ink at 16% for row rules, 34% for section rules and pill outlines.

### Named Rules
- **One ink.** No accent colour on the page itself. Colour enters only through photographs, screenshots and the real tool icons on hover.

## Typography

### Hierarchy
- **Titles** (first screen): Absans uppercase, up to 280px, two words on two lines, the first at the left edge under his name and the second pushed to the right edge. Digital Marketer, Web Developer, AI-Powered Analytics, Growth Marketer, Content Strategist. Two words each, none longer than ten letters, and only what the page or the résumé backs up. His name is not repeated here: it stands top left, and "Hi, I'm Adarsh." follows.
- **Display**: Absans uppercase, 46 to 96px, tracking -0.03em, line-height 0.9. Section headings, "Clinic Desk" included, set in one to three lines that soak in once (they rise from a mask on phones and in Safari).
- **Figures**: Meshed Display Light, up to 360px, tabular. They soak in and never count up, so no wrong number is ever on screen.
- **Item titles**: Absans uppercase, 16 to 42px (jobs, programmes, certificates, tools).
- **Label**: Absans 13.5 to 14.5px uppercase, +0.12em (+0.1em on buttons); 12.5px on phones. Dates, field names, button text, navigation.
- **Body**: Geist, sized for reading on a laptop, from the tokens in `index.css`: leads 20 to 23px (`--t-lead`), his own words 20 to 22px (`--t-text`), descriptions 18.5 to 20px (`--t-body`), notes 17.5 to 19px (`--t-note`), the smallest lines 16.5 to 18px (`--t-small`); phones go one step smaller. Use a token, never a new size; line-height 1.6, measure under 60ch. Geist Mono only in the Clinic Desk terminal and inline code.

### Named Rules
- **No eyebrows.** A label never sits above a heading as decoration; labels name data (a date, a field).

## Layout

A single column of full-width chapters on a gutter of 20 to 56px, content capped at 1440px. Section heads are a two-column split: the display heading left, a short lead bottom-right. Lists are hairline rows, never cards. Pinned moments: the programmes track (sideways, about three screens), the showcase (one scroll per site). Below 900px, or with Motion off, the pinned moments become stacked lists and the header becomes a fixed Menu pill that opens a full-screen menu.

Breakpoints: 1100 (switch labels hide), 900 (stacking, pins off, certificate thumbnails inline), 520 (one-column pills, display at 10vw).

## Elevation & Depth

Flat. The only shadows are a soft lift under the Menu pill (`0 10px 30px rgba(0,0,0,.08)` plus a hairline ring) and under certificate images (`0 18px 40px rgba(0,0,0,.14)`).

## Shapes

Square corners everywhere except the pill: buttons, the Menu control and the switches are fully rounded. Photographs and screenshots sit square in their wells.

## Components

### Buttons
- **Pill**: 46px tall, hairline outline at 34% ink, label type. On hover ink runs in from where the pointer entered, and a difference blend turns the words to paper exactly at its edge; press scales to 0.965. Arrows nudge on hover.
- **Pill solid**: ink fill; hover empties it.
- **Pill ghost**: text only with an arrow, for secondary links ("Read the case study").

### Navigation
- Top-left stacked name; top-right links with a letter roll (each letter slides up, its twin follows at 16ms steps) and the Motion and Dark switches. After 60% of a screen, or below 900px, a fixed Menu pill takes over; the menu is a full-screen dialog in the opposite paper (ink in light, paper in dark) that floods out from the Menu button, with big uppercase links, a focus trap and Escape to close. Closing runs the flood backwards from wherever it stands.

### Switches
- 32 by 18px track in current colour, knob slides 14px; filled when on. Driven by `html[data-motion]` and `html[data-theme]`. The Dark switch floods the new paper out from its own track (`lib/flood.js`, View Transitions); pressed again midway, the flood turns round.

### Rows
- The capstone, tools, jobs, certificates and contact lines share one form: a hairline above, label-type meta, an Absans title. Job rows fill with ink from the pointer on hover (`lib/pour.js`). Tool, certificate and contact rows draw a full-ink rule out from the pointer; tool rows also shift right and their icons take colour.
- The final-year capstone is one closed row under the CGPA (title, a muted one-line summary, View with a plus). A click slides the project open (grid rows 0fr to 1fr, the plus turns to a minus); shut, the panel is inert. The Clinic Desk tools list carries the same grey-until-hover logos as the toolkit.

### Ink field (signature)
- `lib/ink.js`: a WebGL fluid in ink colour over the paper, on the first and last screens. It also draws those screens' big type, so ink can bend the letters and dense ink turns them to paper. The real text stays in the page. Stirred by the pointer, a drop on click, long even sweeps of its own when idle (about three and a half seconds each on a laptop, then a second or so of clean paper). The hand keeps one pace along the curve and lays ink on every frame, so a stroke flows and never steps. The ink runs at full speed under the pointer and at about three quarters of it when left alone. Reading text sits in calm areas where the ink is thinned.
- Between those screens `PageInk` keeps one faint sheet behind the page (10% ink at most in light, 14% in dark, so muted text over it keeps 4.5:1) that follows the mouse and sleeps when nothing moves. Only moving the mouse draws; scrolling never does, and clears what is still wet. Wide screens with a mouse only.
- Without WebGL a still blurred blot stands in and the browser's own text shows. With Motion off there is one still, dry stroke.

### Bleed (signature)
- `lib/bleed.js`: an uneven front of ink runs out from a point and a picture comes up inside it. Used for the portrait, the programme photographs, the certificates, the showcase and the job rows. When a photograph has fully opened, the real picture goes in under the ink canvas and the canvas leaves only after the browser has painted it, so the paper never flashes through. A turn can be interrupted: it carries on from the frame on show. All of them share one WebGL context.

### Work gallery
- A held stage: heading and count top, title and actions left, a 16:10 frame right that bleeds from one site to the next, tab bars along the bottom that fill as you go. One wheel click, swipe or arrow key moves on by exactly one site (`lib/steps.js`); past the first or last the page scrolls on.

### Speed
- Without a graphics card (remote desktops, locked-down computers) `lib/gpu.js` refuses the ink and the still page shows. On a slow one the ink first lowers its detail, then stops and leaves the letters.
- Shaders compile and photographs decode in the background (`warmInk`, `warmBleed`, `readyPicture`) before they are needed. Every loop stops off screen, in a hidden tab and with Motion off.

## Do's and Don'ts

### Do:
- Keep every heading Absans uppercase and every reading line Geist.
- Let scale and hairlines do the structure.
- Give every moving thing a still state under Motion off, and register scroll motion through `addMotion()`.
- Let a new effect be ink, start from the pointer or the thing that caused it, and be able to turn round midway.
- Keep grades and reading text sharp within about a second of arriving.

### Don't:
- Don't add cards, tinted panels or an accent colour.
- Don't count figures up, and don't hold the page behind a loading screen.
- Don't put a label above a heading.
- Don't use Meshed for anything but the figures.

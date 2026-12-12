# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
University admissions readers and recruiters reviewing Adarsh Reddy's application. They arrive from a link in an application, résumé or email, usually on a laptop, sometimes a phone, and want to confirm his grades, achievements, experience and proof of work quickly. Secondary: potential employers and clients for web and marketing work.

## Product Purpose
A personal portfolio that puts Adarsh's academic record and achievements first, then shows the tools he uses, where he has worked and led, his certificates, and the websites he has built. Success: a reader finds his CGPA, programmes abroad and certificates within seconds, can download the résumé and capstone, and leaves remembering the site as his own.

## Positioning
A BBA graduate in Digital Technologies who also designs, builds and ships real websites (including a live clinic dashboard for his father's dental clinic), so the portfolio itself is evidence of the skills it lists.

## Operating Context
Read alongside an application file. Readers skim on a laptop, open the PDFs (résumé, capstone), check certificates, and may click through to live sites.

## Capabilities and Constraints
- Static React 19 + Vite site, prerendered, deployed by Cloudflare Pages from `out/` on every push to main.
- Section order is fixed by the user: hero, about, grades and achievements, tools and applications, where I've worked and led, six certificates, portfolio showcase, Clinic Desk case study, then contact.
- No phone number on the site. Email and LinkedIn are the contacts.
- Fonts supplied by the user are served unmodified (licences in `web/public/fonts/LICENSES.md`).

## Brand Commitments
- His name and the "Clinic Desk" title are set in Meshed Display Light, title case (user's choice).
- The user pinned the look and flow of https://vandanar.design/ as the model: light first (pale warm grey, near-black ink) with a dark-mode switch, large uppercase grotesk type, smooth scroll and scroll-driven moments. Inspiration only: no copied code, copy or pictures.
- Certificates heading says "Six certificates" with no named range of issuers.

## Evidence on Hand
- Grades: CGPA 7.97/10 (BBA, Mahindra University, 2023 to 2026); Class XII CBSE 80.4% (Sadhu Vaswani International School, 2023).
- Programmes: Cornell University summer immersion 2024 (Prof. Neil Tarallo); NUS School of Computing June 2025, AI-Powered Business Analytics, top 20% commendation.
- Photographs: `web/public/media/` (portrait, Cornell lecture hall, NUS photos, certificates).
- Work: four live sites (Clinic Desk, Male Order Erise, Dr. Anam's Dental Clinic, Komorebi) and the Clinic Desk case study (`web/src/clinic/`).
- Documents: `web/public/docs/` résumé and capstone PDFs. Intro video on YouTube.
- No testimonials or invented figures exist; none may be added.

## Product Principles
1. The record comes first: grades and achievements are never more than one scroll away.
2. Show, don't claim: every skill points at a real artifact (a site, a certificate, a document).
3. The site is itself the proof of craft, so finish matters as much as content.
4. Plain first-person voice, no hype.

## Accessibility & Inclusion
Keyboard reachable, visible focus, reduced-motion respected (plus a manual motion switch), WCAG AA text contrast in both themes.

# 🚨 CRITICAL: Brother 1816 font files (open since 4 Dec, Agent B)

**Problem:**
- We have no Brother 1816 font files (OTF/TTF), only letters traced out of the brand PDFs.
- Those traced letters are missing K Q X Z in most weights, some digits, and the punctuation + % : ! ? ( ).
- Figma has no Brother 1816 either (checked 17 Dec: 8,927 fonts, none Brother).
- So every NE27 header is either a stand-in font (Montserrat) or traced type with gaps.

**The font:** Brother 1816 by TipoType (Fernando Díaz, Ignacio Corbo). 16 weights plus 16 "Printed" weights. Sold as desktop/web fonts on tipotype.com, MyFonts and Fontspring (desktop from about $149 for the 16-font family). On **Adobe Fonts** it is **web only** (checked 17 Dec 2026): no desktop activation, and even web use needs a paid plan, so a free Adobe account does not give it.

## How to get the correct files, best first
1. **Ask BFS for the OTF files (recommended, free, fastest).**
   - BFS holds the licence and approved our use on 4 Dec. Their creative team uses the font in every file they sent (job numbers 61384 / 68850).
   - Ask for the full **Brother 1816 family as .otf** (at least Regular, Book, Medium, Bold, ExtraBold; italics if they have them), shared to the Drive client library: `_clients/BFS/01_brand_identity/typography/`.
   - Suggested ask: "Could your design team share the Brother 1816 desktop font files (.otf) you use for the BFS brand, so our motion team can match the brand type exactly under your licence?"
2. ~~Adobe Fonts~~ **ruled out (17 Dec 2026).** Brother 1816 is marked "Web only" on fonts.adobe.com, and web use needs a paid plan. There is no desktop activation, so it can't reach Figma, After Effects or our renderer, with a free or a paid account.
3. **If BFS can't share files: buy a desktop licence** (TipoType, MyFonts or Fontspring). It's our own licence with real OTF files, and needs your OK for the purchase.

## What happens once we have the OTFs
- **Both PCs:** install them (right-click › Install for all users).
- **Agents in Figma:** I regenerate the glyph outlines from the real files, so every letter, digit and symbol exists. Agents set type as vector outlines, which stay Lottie-safe.
  - The Figma connector can't use fonts installed on a PC.
  - Live Brother text for agents would need Figma's **Organization plan** (shared team fonts). We're on Professional.
- **Humans in Figma:** with the font installed you can edit live text in the desktop app.
- **Remotion / mograph code shots** (CYL-5 F House Build 3D, Isaiah's concepts): load the OTFs directly, so the real font renders.

## Until then
- The client's 17 Dec PDFs add Brother ExtraBold digits 0–9, which I'm merging into the glyph set.
- Headers use traced Brother where every letter exists. Words with a missing letter stay in the stand-in font and are flagged in the layer name (`_STANDIN`), so they're easy to find and swap.

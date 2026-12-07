# BFS: client, people, jobs and specs

## The client
- **Builders FirstSource**, NYSE: **BLDR**. The largest US supplier of building products, prefabricated components (trusses, wall panels), millwork and services to professional homebuilders.
- **Audiences:** custom homebuilders, multi-family builders, production builders, repair & remodel.
- **Campaign:** **"Built for How You Build"**, the 2026 rebrand (brand guide ref BFS-26-68850). The idea: *there is no one way to build*. BFS fits products, services, digital tools, local expertise and national scale around how each builder runs their business.
- **Voice:** bold and direct, confident and grounded, "without any marketing jargon". The builder and their work are the hero; graphics support the builder's story.
- **Web:** `bldr.com`; investor relations `investors.bldr.com`; CTA URL in brand layouts `bldr.com/Builders`.

## People
Verified in Nov 2026 by the agent that did the earlier work. **Check current titles at investors.bldr.com before putting any name on screen.**

| Name | Title | Notes |
|---|---|---|
| Peter Jackson | President & Chief Executive Officer | CEO since Nov 2024. NE27 bumper B |
| Pete Beckmann | Executive Vice President & Chief Financial Officer | NE27 bumper C (replaced Dave Rush at Ian's request) |
| Dave Rush | former CEO, retired Nov 2024 | **Never** title him CEO |

The NE27 run of show (v1, 13 Nov) also names presenters Mike Hiller (operations update), Coley O'Brien (financial update), Steve Herron and Todd Vance (awards), Johnny Cope (recognition) and DJ Marcus (house DJ). Their titles aren't verified.

## Our side
- Ian Hobson (Vivid Visuals) is the producer on both jobs; Isaiah Mincher worked on NYSE26 as a contractor. Deal memos, contracts and invoices stay in Ian's Dropbox (`PM/...`), never in this repo or the asset library.
- NE27's run of show is produced by Eventive Show Productions.

## Clearances
- **7 Nov 2026:** the client confirmed full company clearance to use the **Brother 1816** typeface and the **BLDR LISTED NYSE** emblem on the NYSE screen.
- **4 Dec 2026 (Ian):** BFS holds the Brother 1816 licence, approves our use of it in all BFS work, and takes responsibility for any licensing or litigation claim. Use the font on BFS jobs.
- The Brother 1816 font files themselves have **not** been supplied yet (see ASSETS.md); ask BFS for the OTFs.
- Option 4 uses a third-party Kenworth T800 model (CC BY 4.0). Attribution is required, and the client hasn't yet approved the licence or the visible Kenworth badges.

---

## Job `BFSNYSE26`: NYSE x North Star corner screen, Times Square
Spots for the curved corner LED screen at 47th St & 7th Ave, opposite the NYSE Red Steps. NYSE books, traffics and photographs the placement; ads run hourly in rotation.

**Screen and master spec**
| Item | Value |
|---|---|
| Canvas | 5900×3480 px, 8 mm pitch. Face A (7th Ave) x 0–1820; curve x 1820–2840 (90° wrap, r ≈ 649 px); Face B (47th St) x 2840–5900 |
| Length | :15 (15.00 s), static or video, progressive, **no audio** |
| Master | 60 fps, H.265 (hvc1), Main L6.1 high tier, 14 Mbps strict CBR (NYSE allows 12–16), keyint 60, .mp4 or .mov |
| Colour | BT.709 primaries/transfer/matrix, limited range, tagged. Check Dark Navy decodes to (12, 38–39, 71) |
| Co-branding | Required: the BLDR LISTED NYSE emblem (and/or logo) on **both the left and right sides for the whole spot** |
| Geometry | Screen bottom 8.5 m ±0.5 above the street, top 36.34 m (solved 9 Nov). Sweet spot 45 m from the apex at 1.7 m eye height on the corner bisector |
| Review outputs we add | SweetSpot view 1920×1080 (ray-cast from the sweet spot); TimesSquare composite 2048×1536 (mapped into the client's TKTS-steps photo) |

**NYSE rules:** final creative due 5 business days before launch; confirm flight dates 30 days ahead. Delivery is through an upload link NYSE emails; **Google Drive, WeTransfer and Dropbox links are refused** (firewall). NYSE/ICE and Silvercast legal review everything: no violence, sexual content, political messaging, suggestion of financial gain or medical claims; English unless approved; checked for competitive concerns.

**State:** Option 2 Rev J delivered (QC pass, 14.1 Mbps, BT.709). Option 1 (Split Build Z4) delivered as the alternative. Option 3 never started. Option 4 (3D crane, Unreal 5.8 on Ian's studio PC): 7 s v1 master delivered and superseded; v2 in progress.

**Open:** client sign-off on Rev J; Option 4 2K preview of the 15 s v2, then 6K masters; Kenworth badge/licence approval; a surveyed screen height from NYSE (removes the last ±0.5 m).

## Job `BFSNE27`: 2027 BFS National Convention
- **When/where:** 11–14 Jan 2027, Caesars Forum (Forum Ballroom), Las Vegas. General Sessions 1–2 are internal BFS; General Session 3 is BFS + customers.
- **Main stage:** five **3456×1920** LED screens across the ballroom (wall 17280×1920). The small 1536×384 screen is a DJ booth: ignore it. Plate: `BFS_NE27_PixelCounts.png` (2600×1080); layered source `BFS_NE27_PixelCounts_layers.tif`.
- **Layout (Ian's choice):** screen 3 is the centre hero; screens 2/4 mirror each other and 1/5 mirror each other. Mirror the layout, never the photos.
- **Branding:** BFS logo + BUILT FOR HOW YOU BUILD™ only. **No NYSE emblem** (internal event).
- **Bumpers delivered so far:** A SAFETY / AWARDS; B PETER / JACKSON, President & Chief Executive Officer; C PETE / BECKMANN, Executive Vice President & Chief Financial Officer. 3–5 s each (we made 5.00 s at 30 fps), delivered as plate composites only (2600×1080 H.264 BT.709).
- **Run of show (v1, 13 Nov):** many cues are "Bumper or Video?" still to be decided: stage entrances for each executive, the ELT entrance, awards (Safety, Operational), a panel, loops and logo holds, an opening video for GS3 (with "Drum Bots"; screens 1, 2, 4, 5 IMAG, screen 3 the bot video). Expect more bumpers in the same system.
- **Expo booth:** two LED circles (one ring overhead, one cylinder) and four portrait screens. Sizes not yet known; there's a 2160×2160 cylinder motion example in the library.
- **Open:** feedback on photo v01 and graphic v02; per-screen playback format and fps (composites were 30 fps); Bold K is restored in glyph JSON v2 (6 Dec), so JACKSON/BECKMANN can be re-rendered; booth screen specs.

## Pipeline notes for BFS jobs
- Set each job's spec in the PROJECT.md job table; the default 3840×2160 ProRes 4444 master doesn't fit either venue.
- Our renderer outputs ProRes 4444 masters. NYSE needs an H.265 14 Mbps CBR BT.709 encode, and NE27 composites were H.264: add that encode step per job and check the navy decode.
- Photos are embedded at native resolution, so any render scale is fine as long as each photo's source pixels cover its size in the master (YES_NO.md, never upscale). Frames larger than 4096 px are built at half size and rendered at `--scale 2`, because Figma's `export_video` (the V3 reference) caps at 4096 px.

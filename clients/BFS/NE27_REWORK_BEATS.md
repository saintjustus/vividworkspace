# NE27 rework beat sheets (draft for Ian's OK, Agent B, 17 Dec 2026)

Ian asked for 2–3 variations each of HALL-4, CYL-1, CYL-3, CYL-4, CYL-5 and CYL-6:
- **A** is the current concept with the add-on-top polish (see S68 for CYL-1). It needs no beat sheet.
- **B** and **C** are reworks. Each needs Ian's OK on its beat sheet before it's built.

Nothing here is locked; the client design review call (Thu 17 Dec) may change it.

## Ian's picks from the storyboards (17 Dec)
Rough storyboards of every B and C are on Figma page **NE27 Storyboards (draft)**.
- **HALL-4: B (Streams to the corner)**, changed: viewers never see both walls at once, so the main content must not be split across the corner. The whole idea plays fully on the large West wall. South gets *something* related, but it doesn't need to carry the whole idea.
- **CYL-1: C (Capability index)** as a new direction ("I like the vertical list for once"). It must be **quadranted**: the final cylinder will have **4 vertical TV totems** in front of it in quadrant formation, blocking the view. Exact pixel points aren't known; the media server team adjusts on site. **Keep CYL-1 A (S68) too**: fix the trace line (no copy-paste jigsaw) and fix the animation of the pictures' extending borders.
- **CYL-3: C (Four lines)**, changed: all four quadrants start building **at the same time** (no wave), drawn in accurate blueprint style matching HALL-1 Evolving Capabilities (S54 drawing set).
- **CYL-4: none.** B and C stray too far. The correct direction is still the original: a zoomed-in blueprint whose frames stretch and turn into video/photo placeholders (S02 R4). Only change: make it look like a real blueprint (mostly accurate rooms, layout and text, drawing style like Evolving Capabilities). It stays zoomed in, and room sizes adjust to fit the frames.
- **CYL-5: neither.** Go for new directions with more depth: 2.5D/3D camera movement, motion and effects.
- **CYL-6:** no pick yet.

Ian's answers to the follow-up questions (17 Dec):
- **CYL-1 C quadrants: self-contained, staggered.** Each quadrant has its own header, vertical list and footage box, with clear gaps at the quadrant edges where the totems stand. At any moment each quadrant's green bar sits on a different capability.
- **Totem scope: only CYL-1 C for now.** The other cylinder clips keep their current layout rules.
- **S68 pop-out, in Ian's words:** "The Subject and cutout start flush then the photo background shrinks inward, exposing the subjects mask edges. This shrinking should be ramped and smooth and unique to draw attention to it. Smooth but not so subtle you miss the movement"
- **CYL-5: Figma, faux 2.5D.** Parallax layers, push-ins and depth blur. Send 2 or 3 rough beat sheets and storyboards first, for Ian's OK, before building.

Ian, 17 Dec (on S70): **"CYL 3C should be blueprint background (remember expo screen should not be whiteout)".** Rule for every expo screen (cylinder, Halo): blueprint Builder Blue ground, never Limestone/white. The S54 drawing style carries over as linework, type and accuracy only, inverted to light lines on blue. Applies to S70 (CYL-3 C) and the CYL-4 rework (S72).

Built so far (drafts, preflight READY, nothing pushed):
- CYL-1 A: `[B] S68_CYL-1_EnterpriseCap_NetworkCarousel_R5A_AddOn` (582:2) v4. Non-repeating 45° trace line; the pop-out now follows Ian's spec (window shrinks over 1.4 s on a strong ease-in-out, shadow fades in as the cutout separates).
- HALL-4 B: `[B] S69_HALL-4B_National_StreamsToLocal` (603:2). Changed from the beat sheet above: the whole idea plays on West (three national slots and stats, streams merging into a local node, YOUR LOCAL TEAM slot, headline). South is an echo only: a short stream stub, a second local node, a slow photo carousel, chat bubbles and a flow line. Headline and its Hulu border stay left of the West door zone.
- CYL-3 C: `[B] S70_CYL-3C_AdvMfg_FourLines` (606:2). All four sheets draw together from 1.2 s in the S54 drawing-set style (Roboto Condensed, navy linework, title blocks): Fink truss, wall panel with window R.O. and header, TJI joists with READY-FRAME® pre-cut boards, pre-hung door with casing and jamb section. Video slots and stat boxes land at 10–12 s; the end header (MORE PRECISION. LESS WORK ON SITE.) sits over dimmed sheets from 25.6 s. Recoloured 17 Dec to the blueprint ground (Builder Blue, white members, Digital Blue dimensions and plate labels).
- CYL-4: `[B] S72_CYL-4_DesignEstimating_Blueprint_R5_RealPlan` (617:2, 30 s). Same structure as R4 (pan 700 px over 30 s, rooms stretch open into placeholder frames), drawn as a real plan at R4's zoom (about 30 px per foot, house runs off the bottom edge like R4): a 74 ft single-storey house, front entry at the top, 16 rooms with believable sizes, doors with swing arcs, windows with glass lines, fixtures, room names with ft-in sizes that update as walls move, and a top dimension chain. Openings: KITCHEN at 6 s (IMG_01, 22'-7" × 14'-10"), ENTRY at 13 s (VID_01, 11'-8" × 17'-4"), PRIMARY SUITE at 20 s (IMG_02), STUDY at 25 s (IMG_03); each wall move anticipates, overshoots and settles, the slot border trims on, then a Hulu-bordered chip with One Dot and pulsing rings. Blueprint ground, atmosphere behind the plan. All slots sit above the bottom-15% line.
- CYL-1 C: `[B] S71_CYL-1C_EnterpriseCap_CapabilityIndex_Quadranted` (610:2). Four self-contained quadrants with 60 px gutters at the quadrant edges (approximate totem gaps; hidden guide layer). Each has a header, a footage box with crossfading stand-ins, a 6-row capability list and a green bar; bars start one row apart and step every 4.5 s. End boxes: OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE.

Every variation gets the locked checks:
- **Atmosphere, never static:** glow, drifting brand squares, twinkling nodes, layered depth.
- **Brand pieces used with purpose:** Hulu borders on the text and header boxes, animated smoothly and subtly (slow chase, gentle node pulse); the One Dot; rings.
- **Like elements treated alike:** picture frames don't need Hulu borders (sometimes they can), but every frame of the same kind gets the same treatment, styled slots included (Ian, 16 Dec).
- **Styled slots,** not grey placeholders.
- Layers built far / mid / near, so the later 2.5D pass drops in.

Other rules that apply:
- Cylinder: halves with split + pan, or static exact quadrants; seamless wrap; bottom 15 % clear.
- Hallway: West 0–2432, South 2432–4032 (built size); nothing over the doors (W x 1178–1582, S x 3154–3555, y 768–1024).
- Lengths follow the runtime-plan draft (not approved).

## HALL-4 National Scale & Local Expertise: "NATIONAL RESOURCES. LOCAL EXPERTISE." (40 s)

Now: S58–S60 put small cards and a dot map on a mostly empty wall, so the content is too small for the wall. HALL-3 R10 already uses the Coast to Coast map, so these variations avoid a map-led layout.

**B: Streams to the corner** (grows out of S59)
1. **0–8 s:** on West, three large Hulu video slots rise (MANUFACTURING, DISTRIBUTION, DELIVERY FLEET), each with a big Accent Blue stat box and a NATIONWIDE chip (Y28 national style, stand-in figures).
2. **8–16 s:** Digital Blue flow lines draw from each slot toward the corner, with brand squares travelling along them, and merge into one line.
3. **16–26 s:** the line turns the corner onto South and ends at a local-yard node with a ring. The node opens into a portrait slot, YOUR LOCAL TEAM, with Builder Blue chat-bubble chips (Y28 single-facility style).
4. **26–36 s:** headline line 1 sits on West, line 2 on South, while the whole system keeps flowing.
5. **36–40 s:** the slots trade footage and the clip loops.

Purpose: national scale funnels down to people you know. All lines run above the doors.

**C: Call and response across the corner**
1. **0–27 s:** three pairs, one every 9 s. West shows a big aerial slot with one national stat (Accent Blue box and NATIONWIDE chip). Each time a stat lands, South answers with a matching local moment: a person slot and a chat bubble. For example, a national location count is answered by "Your yard: 12 miles away" (stand-in).
2. **27–36 s:** both faces lock up: NATIONAL RESOURCES. on West, LOCAL EXPERTISE. on South. The atmosphere swells.
3. **36–40 s:** out, and loop.

Purpose: makes the headline literal, big resources and personal service, using the client's own national-vs-local stat formats.

## CYL-1 Enterprise Capabilities: "OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE." (40 s)

Now: R4 is a carousel with copy-pasted line work and no story, and it borrows the HALL-3 headline.

**A (add-on-top, S68):** also redraw the network trace line so it stops repeating the same copy-pasted jigsaw pattern (Ian, 16 Dec).

**B: One order's journey** (halves, split + pan)
1. **0–4 s:** the line becomes a route with a direction, and one traveller appears: a Safety Green square with a ring, YOUR ORDER.
2. **4–16 s:** stations 1–3 (DESIGNED, BUILT, STAGED). As the traveller arrives at each, its node ring pops, its Hulu card draws on, and its photo slot rises from the far layer and settles.
3. **16–28 s:** stations 4–6 (LOADED, DELIVERED, INSTALLED). Stations already passed dim slightly.
4. **28–36 s:** the headline box lands with the BFS logo and the Built for How You Build™ lockup.
5. **36–40 s:** the route fades and the clip loops.

Purpose: one partner carries the job end to end.

**C: Capability index** (halves, static)
1. **0–4 s:** the header and a Hulu-bordered list of six capabilities draw on, with a Safety Green Scroll Bar (a brand element) beside the list.
2. **4–31 s:** the bar steps down the list, one item every ~4.5 s. A large slot beside the list cross-fades to each capability's footage, with a one-line proof chip and a slow push.
3. **31–37 s:** the list collapses into the headline box and the logo lockup.
4. **37–40 s:** loop.

Purpose: "everything BFS does" at a glance, legible from booth distance.

## CYL-3 Advanced Manufacturing: "MORE PRECISION. LESS WORK ON SITE." (35 s)

Now: S08 ignores the cylinder format, leaves no room for headers or text boxes, and has no Hulu effects.

**B: Plant floor** (halves, split + pan)
1. **0–4 s:** a header box is fixed top-left of each half (One Dot + MORE PRECISION.). A production line starts panning, drawn in blueprint line style from real plant references: truss table, saw, wall-panel line, READY-FRAME® cut station, door assembly.
2. **4–18 s:** stations 1–3. As each station reaches the centre, a Hulu video slot rises above it and a capacity stat chip (stand-in) snaps beside it.
3. **18–27 s:** stations 4–5, the same way.
4. **27–33 s:** the last station hands a finished truss onto a truck, and line 2, LESS WORK ON SITE., lands.
5. **33–35 s:** loop.

**C: Four lines** (static exact quadrants, 575.75 px each; the wrap seam falls on a quadrant edge)
1. One product line per quadrant: Q1 Trusses, Q2 Wall panels, Q3 READY-FRAME® / EWP, Q4 Doors & millwork.
2. In each quadrant, a real-reference line drawing appears and its dimension callouts snap in. A Hulu video slot slides over half the drawing, then one stat chip lands. The quadrants run as a wave, Q1 to Q4.
3. All four quadrants dim, and the header spans each half with a slow push.

## CYL-4 Design & Estimating: "SOLVE IT ON PAPER. NOT ON THE JOBSITE." (35 s)

Board note (Ian): base it on a real blueprint, with doors, hallways and believable room sizes, in true blueprint type and drawing style.

**B: Plan to takeoff** (halves, split + pan)
1. **0–5 s:** a title block and a real single-family floor plan draw on, taken from a reference plan: wall thickness, door swings, windows, hallway, stair, garage, correct proportions. White line work on Builder Blue, architectural lettering, dimension strings.
2. **5–22 s:** a scan line passes over the plan. Rooms highlight one by one with Hulu borders while a takeoff box tallies line items: studs, trusses, sheathing, windows, doors (stand-in counts).
3. **22–28 s:** an estimate summary card lands.
4. **28–35 s:** the headline.

**C: Catch it early** (halves, the same real plan, static with a slow push)
1. Three design issues appear on the plan as redline clouds in Builder Red, for example: a beam meets the stair opening, a window lands on a shear wall, a door swing hits a cabinet.
2. Each issue gets a chat bubble, "Flagged in design", then resolves: the cloud turns Digital Blue and a "Solved on paper" chip lands.
3. Throughout, a Hulu slot beside the plan shows designers at work.
4. The headline.

Purpose: problems found in design cost nothing on site.

## CYL-5 Delivery & Installed Services: "WE BRING MORE OF THE JOB TOGETHER." (40 s)

Now: photos move along a simple line over a static background (5A–5C).

**B: Dispatch board** (halves, split + pan)
1. **0–4 s:** a header box top-left and a jobsite time ruler (6 AM to 3 PM) that pans slowly, with a Safety Green NOW line held at the centre.
2. **4–20 s:** events arrive on time as Hulu chips: 06:30 STAGED, 07:15 LOADED, 09:00 DELIVERED. Each opens its video slot above the ruler.
3. **20–32 s:** 10:30 CRANE SET and 13:00 INSTALLED, the same way.
4. **32–38 s:** an ON-TIME IN-FULL chip stamps, then the headline.
5. **38–40 s:** loop.

Purpose: coordination you can see.

**C: Around the cylinder** (full wrap, continuous)
1. A road band at mid-height wraps the whole cylinder. A BFS truck (side view, stand-in art) drives one lap per loop, seamless because the screen wraps.
2. Stations rise behind the truck as it passes: yard staging, loading, jobsite drop, crane lift (the panel lifts out of the truck into its slot), install crew. Each station is a Hulu slot with a label.
3. The headline box travels with the truck.

⚠ This is close to the HALO-1 Fleet Loop idea (trucks circling).

**Round 2, depth directions (17 Dec, after Ian rejected B and C).** Ian wants more depth: 2.5D/3D camera movement, motion and effects. Built in Figma as faux 2.5D: scale for the camera push, parallax by layer depth, layer blur for focus, fog plates, drop shadows. All Lottie-safe, so the clip can go to a true 2.5D pass later without rebuilding the beats. Rough storyboards are on page NE27 Storyboards (draft): `[B] SB_CYL-5D_PushThroughTheJob` (628:2), `[B] SB_CYL-5E_DepthLanes` (628:148), `[B] SB_CYL-5F_PiecesComeTogether` (628:288). Photos are stand-ins. Every direction keeps the blueprint ground, the moving atmosphere, the Hulu header and chips, One Dot and the rings, with nothing key below the bottom-15% line.

**D: Push through the job** (halves, faux dolly, 40 s)
1. **0–5 s:** a perspective floor grid recedes to a vanishing point. The first stage (STAGED) waits deep in space, small, blurred and in fog. The header box sits top-left.
2. **5–12 s:** the camera dollies in: the portal scales from 0.35 to 1, blur goes from 12 to 0 and the fog lifts. The photo splits into three planes that drift at three speeds: the plate, a cut-out subject (rembg) and a near dimension line. Rack focus lands on the 06:30 STAGED chip and the rings pulse.
3. **12–30 s:** fly-through, one stage about every 6 s. The current plane scales past the camera (1 to 2.2), blurs and fades, and the next stage is already waiting behind it: 07:15 LOADED, 09:00 DELIVERED, 10:30 CRANE SET. The camera drift swaps sides each stage, with a 1° roll.
4. **30–40 s:** 13:00 INSTALLED settles full-frame. All five stage chips line up in depth, far to near. The headline box swells forward out of depth (blur to 0). To loop, the scene recedes back into the fog.

Strongest single camera move of the three: it reads as travelling through the job.

**E: Depth lanes** (full wrap, seamless parallax, 40 s)
1. Three lanes at three depths wrap the whole cylinder:
   - FAR: yard and plant line art, 4 repeats, drifts 576 px per loop.
   - MID: stage photo slots on a route line, 2 repeats, 1152 px per loop.
   - NEAR: oversized blurred parts (truss chords, dimension arrows), 1 copy, 2303 px per loop.
   Each lane moves exactly one repeat per loop, so the 40 s loop is seamless with no jump.
2. **0–6 s:** the lanes ease in and find focus, far to near.
3. **6–30 s:** about every 6 s, the slot nearest each half's centre pulls focus. It scales toward camera (1 to 1.2), its neighbours blur, a Hulu chip names the step (06:30 STAGED … 13:00 INSTALLED) and the rings pulse. Both halves do this at once.
4. **30–36 s:** all five steps line up on the mid lane. The route line turns Safety Green and runs through them, joining the job into one line.
5. **36–40 s:** the headline box (Hulu) rides the mid lane, once per half.

Best fit for the wrapped cylinder, and the only one of the three with a seamless loop. Its camera is the calmest.

**F: Pieces come together** (halves, exploded build in depth, 40 s)
1. **0–5 s:** a jobsite plate floats mid-depth, with delivered pieces hovering around it at three depths. Far pieces are small, blurred and dim; near pieces are big and sharp, with soft shadows.
2. **5–18 s:** deliveries land. Each piece flies in from depth on a curve; its blur resolves and its shadow tightens as it lands on the plate. Chips mark 06:30 STAGED, 07:15 LOADED and 09:00 DELIVERED. The camera sways in a slow faux orbit, with layers shifting by depth.
3. **18–28 s:** the trusses drop in from above, overshoot and settle (10:30 CRANE SET). Windows and the door click into the walls (13:00 INSTALLED).
4. **28–40 s:** the assembled house holds, and a styled slot behind it fades up with the real installed photo. The headline box lands. To loop, the pieces drift apart back into depth.

Most literal "we bring it together" story. Uses the S70/S72 line-art language in iso, and real footage arrives only at the end.

### CYL-5 F in real 3D (mograph: Remotion + three.js), Ian 17 Dec: "make it look like a real 3D design … a house in 3D being built", built overnight
Shot file `mograph/shots/BFSNE27CYL_S73_CYL5F_HouseBuild3D.jsx` (owner B). 4606×1728, 30 fps, 40 s seamless loop. Two halves (2303 each), each with its own camera on the same 3D scene: half A sees the front of the house, half B the back (180° apart), so each side of the cylinder sees the house from its own side. The halves fade out at their edges over a background that wraps, so there's no seam at x 0 / 2303 / 4606.

**The house (real platform framing, in feet, checked against the H-B / R-B references):** 32'×24' single storey on a concrete stem wall. 2x6 sill plate, 2x10 rim and floor joists at 16" o.c. on a centre girder over piers, 23/32" OSB subfloor in staggered 4×8 sheets. 2x6 wall panels (studs at 16" o.c., single bottom plate, double top plate, 92-5/8" studs), king and jack studs, 2-2x10 headers, rough sills and cripples. Openings: front, 3050 SH windows and a 3068 entry door; back, two windows; one window each side. Roof: **Fink (W) trusses, 6/12, 24" o.c.**, flat bottom chord, 12" overhang, gable-end trusses with studs at 16" (not scissor).

**Look:** blueprint ground (Builder Blue, static wrap-safe grid). Members are solid light "model" lumber with soft real shadows, outlined in thin Digital Blue. A dashed Digital Blue ghost of the finished house ("the plan") sits where each piece will land and fades as it lands. Fog in depth: far pieces dim into the blue. Roboto Condensed CAD callouts in the S70/S72 style, and the headline in Brother 1816 outlines.

**Beats** (camera: slow orbit sway, ±16°, periodic in 40 s; push in for the build, pull back for the end card):
1. **0–5 s, exploded in depth.** The foundation sits on the plan grid with ground dimensions (32'-0", 24'-0"). Every delivered piece hovers around it at its own depth and bobs: floor sheets low and wide, wall panels out to the sides, trusses fanned high above, windows and door outside their openings. Header box (Hulu, One Dot): DELIVERY & INSTALLED SERVICES.
2. **5–10 s, 06:30 STAGED.** The floor system flies in on curves and lands: sill/rim/girder, joist bundles, then the subfloor rows. Callout: 2x10 FLOOR JOISTS @ 16" O.C.
3. **10.5–18 s, 07:15 LOADED and 09:00 DELIVERED.** Wall panels land in two batches (front and left, then back and right). Edges flash Digital Blue on landing, with a ring at the landing point. Callouts: 2x6 STUDS @ 16" O.C., 2-2x10 HEADER.
4. **18.5–25.5 s, 10:30 CRANE SET.** The camera rises. Seventeen trusses glide in under crane cables and set one after another, with a soft settle. Callout: FINK TRUSS · 6/12 · 24" O.C.
5. **25–29 s, 13:00 INSTALLED.** Windows and the door slide in from outside and click into their openings. Callouts: 3050 SH WINDOW, 3068 ENTRY DOOR.
6. **29–34.5 s, together.** Chips exit (the border leads). The headline box lands: WE BRING MORE OF THE / JOB TOGETHER. A styled VID_01 slot (installed home, video placeholder) draws on. The finished frame holds while the camera orbits.
7. **34.5–40 s, loop.** The headline and slot exit, and the pieces exhale back out to their exploded positions (reverse order), landing exactly on frame 0.

Atmosphere throughout, behind the content: drifting brand squares, twinkling grid nodes, faint layered outlines and a breathing glow behind the house. Hulu borders on the header, chips and headline (slow chase, soft corner-node pulse). Nothing key below the bottom-15 % line. Internal preview only: no Frame.io, Drive or tracker push until Ian or Isaiah says so.

## CYL-6 People & Expertise: "EXPERTISE BEYOND THE PRODUCT." (32 s)

Now: R5 uses slanted cards and diagonal stripes (the client said no slashes, 12 Dec), with grey person placeholders.

**B: Expert spotlight** (halves, static with a slow push)
1. Four experts, about 7 s each, one at a time per half. Each gets a large portrait slot with a Hulu border, a name and role chip, and three "Ask me about" chips that pop in. For example, a window & door specialist: sizing, code, lead times.
2. Behind each expert, faint real-reference drawings of their product drift in the far layer: a window section, a door, a trim profile, a plan sheet.
3. The Hulu border carries each change: the outgoing expert's border leads the exit into the next.
4. The headline.

**C: Team wall** (halves, split + pan)
1. A wall of many small team-portrait slots pans slowly in the mid layer.
2. Every few seconds one tile is picked out: its Hulu border draws and its ring pops, and an info card slides out beside it (role and one line of expertise). No tile grows (N7).
3. The headline stays fixed in a header box throughout.

Purpose: many experts, each one a real face.

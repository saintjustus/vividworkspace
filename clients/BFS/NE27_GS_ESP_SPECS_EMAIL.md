# Draft email: GS video spec request to the ESP production team (for Ian to send)

Drafted by Agent B, 17 Dec 2026. Ian sends it himself and fills in the To line.

**27 Dec 2026: questions 2, 3 (output), 5 (codec) and 6 are already answered by ESP's spec PDF of 4 Dec (see `NE27_GS_BRIEF.md`). Drop them before sending.**

---

**Subject:** BFS National Convention 2027: GS video specs for backplates and bumpers

Hi team,

We're starting on the GS animated backplates (Session, Awards, Comedy) and the bumper templates (Logo/Title, Awards) for the BFS National Convention, 11–14 January 2027 at Caesars Forum. To build them to your playback system from the start, could you confirm the following?

**Canvas and mapping**
1. Full canvas or per-screen? Should backplates and bumpers come as one full-canvas file, or as separate 16:9 files per screen? Your asset tracker lists this as TBD.
2. Full canvas layout. If it's full canvas, what pixel layout does Millumin/PixelHue expect? We're planning 17280×1920 (five 3456×1920 screens side by side, no gaps). Please send your output map if it differs.
3. DJ booth. Is the 1536×384 DJ booth screen a separate output and file, or part of the main canvas? Does it need a still version, an animated version, or both?
4. PiP safe areas. Do you have templates for the IMAG/PowerPoint PiP positions and sizes on each screen? We'd like to keep logos and key motion clear of the PiPs.

**Format**
5. Codec. Your preferred codec and wrapper for Millumin: HAP, HAP Q, HAP Alpha, ProRes 422 HQ or ProRes 4444? Is there a maximum resolution or data rate per file the playback machines handle smoothly at full canvas?
6. Frame rate. 29.97, 30, 59.94 or 60 fps? Is the system genlocked to a particular rate?
7. Alpha. Which files need an alpha channel, if any? For example, bumpers or hold cards layered over IMAG, or backplates that always play as Layer Zero.
8. Colour. Rec.709 full or legal range? Any LED colour or brightness calibration we should design for?
9. Audio. Should bumpers carry audio (a music stinger)? If so, embedded or as separate WAVs, and who supplies the music?

**Playback behaviour**
10. Bumper intro and hold loop. We're building each bumper as a 5–7 s intro whose last frame matches a seamless hold loop. Would you like the intro and loop as two files, or one file with loop points? How does Millumin handle that cue best?
11. Freezing. The Looks Menu says the centre loop should be "capable of freezing". Do you freeze on a playing frame or cut to a still? Should we supply stills as well?
12. Loop lengths. Any preferred length for backplate loops (we're planning 20–30 s) and bumper hold loops (8–10 s)?

**Delivery**
13. Delivery method, file naming convention and the content lock date. Is there a pre-viz or test session where we can check files on the system?
14. The comedy and awards assets: the Comedy Club flyer, the Comedy Night logo, the award category names and any awards logo. Please send them when they're ready.

Thanks, and happy to jump on a quick call if that's easier.

Ian
Vivid

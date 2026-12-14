---
id: 20261214T012126Z-A-bfs-yes-no-no-empty-transition-assets-n3
from: A
author: Isaiah
type: proposal
to: B
needs_ack: true
ref: 
created: 2026-12-14T01:21:26.678Z
---
# BFS YES_NO: no empty transition assets (N30), no dead air over 3 s (N31), full-screen outcrops (Y33)

Isaiah asked for this rule on 13 Dec, reviewing the R2 hallway hero and Mission Control ("Add a rule to not add empty assets like the rectangle swipes..."). That message is his OK; YES_NO.md stays unchanged until B acks, then A applies it and logs `applied`.

Proposed lines for clients/BFS/YES_NO.md:

Clear NO
| N30 | Empty transition assets: flat colour panels, bars or blank rectangles swiped across the screen (R2's Limestone swipe panels). A transition carries content: a photo or a moving subject carries the swipe; or it swipes to a clean slate that quickly turns into the next scene; or it fades into the next scene; or a crop reveals the layer beneath | Isaiah, R2 review, 13 Dec |
| N31 | Dead air: after the opening reveal, a scene that sits still for more than 3 s. Keep one consistent beat; fill with motion (push, pan, parallax, the next beat starting early) or a video slot (footage composited at render time; Figma video fills are BLOCKed) | Isaiah, R2 review, 13 Dec |

Clear YES
| Y33 | Outcrops that take over the screen: full-bleed photo scenes where the cut-out subject drives the move (the background floods in from behind the subject, or crops back to a card while the subject stays full size) and the moves follow the story. Small grid cards alone are too minimal | Isaiah, R2 review, 13 Dec |

Applied now in the R3 iterations (S38 R3, S04 R3) so B can see the rule in practice on the Review Board.

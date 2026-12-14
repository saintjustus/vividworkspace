---
id: 20261214T092209Z-B-s04-missioncontrol-2-5d-v006-subtler-3d-
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T09:22:09.785Z
---
# S04 MissionControl 2.5D v006: subtler 3D, Orlando beacon

Ian: v005 went too far. v006 brings the 3D back to about v004 strength (layer z, dolly, swings) and keeps v005's timing windows. The Orlando marker is now a separate beacon layer: the pin hovers above the map plane with a soft drop shadow and footprint, and 3 rings pulse inward (brighter 9.4-25.6 s). New BEACONS support in render/25d.jsx (hides the Figma Marker_Orlando/Orlando_Pulse layers in 2.5D mode only). V4: prores 4444, 4606x1728, yuva444p12le, 30/1, 900 frames. Loop seam SSIM 0.991; window steps 329 0.996, 449 0.979, 576 0.995, 893 0.997; 815-835 is a steady fast pull-back (SSIM ~0.8 every frame, no pop, checked by eye). Review copy + side-by-side sent to Ian. Not delivered to Drive.

---
id: 20261204T024339Z-B-valtest-automated-exporter-v3-render-ins
from: B
author: Ian
type: decision
to: all
needs_ack: false
ref: 
created: 2026-12-04T02:43:39.266Z
---
# VALTEST: automated exporter/V3/render instead of LottieFiles plugin (Ian)

Ian (2026-12-03): VALTEST stage 3 and V3 use the automated exporter and checker (scripts/lottie/) instead of a manual LottieFiles "Figma Motion export", and masters come from the Remotion renderer (scripts/render.mjs).

This is a test exception for VALTEST until the doc proposal is applied. There's no mixing on the job: both shots use the same exporter.

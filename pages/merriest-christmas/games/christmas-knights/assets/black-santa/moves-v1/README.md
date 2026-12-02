# Black Santa: basic movement asset pack v1

18 right-facing rendered key poses, generated from the exact approved Sovereign Root reference with the built-in image_gen tool. All three sheets are 1536 x 1024 RGBA PNGs arranged as three columns by two rows. Alpha was checked at the corners and grid gaps. The dark backdrop visible in some generation previews is not an opaque background.

## Sheets (left to right, top row then bottom row)
- Locomotion: idle guard; walk contact A; walk passing; walk contact B; crouch; jump apex.
- Strikes: jab startup; jab contact; jab recovery; front kick contact; uppercut contact; staff thrust contact.
- Defense: standing block; crouch block; hit recoil; landing/get-up; throw reach; knockdown.

frames.json supplies the source rectangles. prompts.json preserves the exact final generation prompts. Original outputs are retained in Codex generated_images; provenance.json identifies them. No reference-game art or audio was used.

## Animation handoff
These are editable raster source assets and key-pose studies, not finished seamless cycles or a newly playable character. Do not use image bounds as hitboxes or source-cell centers as final pivots. Align pelvis/ground anchors and maintain body scale before playback. Check the weapon hand continuity, hat emblem, staff length and coat trim between frames; generated details vary. The corrected movement sheet retains the full-length staff. The three walk studies are not a complete walk loop. The throw reach is only the grab startup, not a complete throw sequence.

Next pass: second walk passing pose, idle breathing frames, jump takeoff/descent/landing transitions, kick and uppercut startup/recovery, high/low reaction transitions, attacker/victim throw sequences, then manual pivot alignment and frame timing against the existing 60 Hz engine. Gameplay mechanics and current four-character roster are unchanged by this asset pack.

# Remaining cast: six-pose starter assets

Four original rendered sprite sheets based on the existing character concepts: Jack Frost, Old Man Winter, the Abominable Snowman of the North, and the Ghosts of Christmas. Each contains six right-facing key poses in a 3-column, 2-row layout: ready, punch, kick, crouching block, hit recoil, knockout. 24 new poses total.

PNG sheets are 1536 x 1024 with alpha transparency. frames.json lists source cell rectangles. prompts.json preserves the exact built-in image_gen prompts; provenance.json maps delivered files to original generated outputs. Original generation files remain intact. No original-game audio or art was imported.

These complete six-pose starter coverage for the cast, but do not add playable characters or finished animation cycles. The Ghost is a single three-aspect entity; its kick manifests a spectral leg. Separate aspect-switch animations remain future work.

Before gameplay integration: align ground/pelvis pivots, normalize body scale between poses, inspect cloth/prop/hand continuity, clean cell-edge spill, and author startup/recovery and movement in-betweens. The large Abominable knockout uses a wider source rectangle supplied in frames.json overrides to include its full silhouette. AI-generated pose sheets are editable raster studies, not a rigged model or guaranteed frame-perfect sprites. Current engine and four playable fighters are unchanged.

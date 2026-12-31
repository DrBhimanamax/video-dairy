# Motion and transitions

## Implemented paper leaf

Agent 5 owns `client/src/diary/bookGeometry.ts` and its deterministic test suite. The exported `createLeafGeometry(width, height)` creates a 64-by-24 indexed grid: 1,625 vertices and 3,072 triangles. `updateLeafGeometry(geometry, width, height, progress, direction = 1)` deforms that same grid in place. UVs, triangle indices, mesh identity and photographs remain unchanged. Vertex normals and both bounding volumes are recomputed for the bent surface.

This is not a rotating rectangle. Each horizontal paper row is the exact integral of a spatially varying tangent angle. The curl amplitude is 0.82 radians multiplied by `sin(pi * progress)`. A restrained 0.14-radian height-dependent twist lets the upper free corner lead. The surface bows at midturn and settles exactly flat at either endpoint. Horizontal material arc length is preserved; this is a lightweight visual paper model, not a full cloth simulation.

### Coordinates and winding — engineer handoff

The book lies in the local XY plane; its visible resting face points toward +Z and the camera is on the +Z side, looking towards the binding. Use a modest perspective, not a dramatic orbit. Width and height are positive world-space dimensions. The binding is the entire line `x=0, z=0`; `y` spans `-height/2..height/2`. Geometry contains **no layer offset**. Apply the small rest-sheet elevation to `mesh.position.z` externally, preserving the spine.

Default direction `1`: progress 0 is flat on the right (`x=0..width`); progress 1 is flat on the left (`x=-width..0`). Direction `-1`: progress 0 is flat on the left; progress 1 is flat on the right, retracing the forward path. Reverse direction changes progress internally, so do not also mirror or rotate the mesh. Do not apply a separate rigid Y rotation during a curl.

Triangles are counterclockwise toward +Z at forward progress 0: `(bottom-left, bottom-right, top-left)` then `(bottom-right, top-right, top-left)`. At progress 1 their outward front normals point to -Z. **Do not reverse indices or flip normals at midpoint.** The camera then sees the leaf's back face. UV `u=0` is at the binding, `u=1` at the free edge, `v=0` at the bottom and `v=1` at the top. A standard `CanvasTexture` with default `flipY=true` matches this orientation.

Use actual photo-composed front and back textures. A straightforward implementation shares this geometry between two meshes: front material `FrontSide`, reverse material `BackSide`. Both have the same transform and the same engine-supplied Z offset; culling selects the visible surface. To keep the back-page photos and labels readable when the sheet rests on the left, mirror **the back texture's U coordinate only** (`repeat.x=-1`, `offset.x=1`); the original source photographs are not edited. Verify this visually. Avoid `DoubleSide` with a single map, which would show a mirrored duplicate instead of distinct front/back content. A shader using `gl_FrontFacing` to select and orient the two maps is also valid.

The module is a zero-thickness surface; the engine owns the visible thin paper edge, page stack, hardcover opening, localized moving shadows and texture assignment. A paper-colored edge strip can follow the perimeter if needed; this specialist has not added separate edge geometry outside the agreed module contract. Engine shadow settings should be tested at the vertical midpoint so the overlaid two-sided meshes do not cast duplicate or missing shadows.

The pure helper is `leafPoint(width, height, u, v, progress, direction = 1) -> {x, y, z}`. Coordinates and progress are normalized and finite values are clamped to 0..1. Invalid dimensions or nonfinite inputs throw rather than corrupt the GPU buffer.

## Timeline and photographic transitions

Hold each destination spread while its photographs change. Photo beats must repaint the same mounted textures on **both** stationary pages. Use the original images proportionally contained inside generous mounts; subtle photographic movement must stay within those mounts without cutting off people. Use approximately 0.8–1.1 seconds for photo crossfades and leave each image clearly readable for roughly 5–7 seconds, with longer holds if the storyboard calls for them. These are engine/painter settings, not hidden geometry timers.

Curl **only** when the destination chapter changes. Recommended duration: **1.65 seconds**, within the required 1.5–1.8-second range. A gentle eased normalized progress such as `p*p*(3-2*p)` is appropriate, applied once by the timeline owner. Hold source and destination page textures stable through the curl; do not crossfade all book content, advance a photo beat or replace the paper halfway across. Show the current right page on the front and the next chapter's left page on the back; the underlying destination right page can be revealed as the leaf travels left. Retire/rebase the completed leaf without an endpoint pop.

There is no internal wall clock, requestAnimationFrame, autonomous tween or easing in the geometry module. Calling the updater twice with the same progress produces identical vertices and normals. The engine must stop advancing its shared elapsed time while paused, including cover opening and a partly turned leaf; audio follows that same playback state. This makes continuous pause and resume possible rather than merely freezing a screenshot.

For reduced motion, keep both pages flat and make a restrained 0.45–0.6-second crossfade between complete destination spreads. Skip the lifted curl and photographic pan/zoom. This preference is an **engine-level fallback**; passing intermediate progress to this module would still bend paper.

## Tests and verification boundary

The suite tests exact flat endpoints, a fixed full-height spine in both directions, nonplanarity and corner lead at midpoint, gentle lift/settle, preserved row arc length, finite bounded coordinates, exact reverse retracing, overshoot clamping, UV/index continuity, face winding, recomputed finite unit normals, bounding-volume refresh and identical paused poses.

The project-level Vitest configuration currently includes only `server/**/*.test.ts`. This client suite can be run using a temporary configuration with root `/home/ubuntu/livingdiary`, Node environment and include `client/src/diary/bookGeometry.test.ts`; no shared runner file was changed by this agent. Unit-test execution result will be recorded below after the run. These checks do **not** certify the integrated film. Independent runtime QA must watch the whole 1.65-second curl continuously and inspect both photo-bearing faces, back-page text orientation, contact shadows, pause midturn, reduced motion and the resting-spread handoff.

### Executed checks

On 31 December 2026, the isolated Vitest run completed with **1 test file and all 12 tests passing**, in 1.62 seconds including runner startup. Re-run from `/home/ubuntu/livingdiary` with:

```sh
./node_modules/.bin/vitest run --config /tmp/livingdiary-motion-vitest.config.mjs
```

That temporary config exports `{ root: "/home/ubuntu/livingdiary", test: { environment: "node", include: ["client/src/diary/bookGeometry.test.ts"] } }`. If the sandbox is reset, recreate it or have the parent add this suite to the project's test include list.

Targeted strict TypeScript checking of `bookGeometry.ts` and `bookGeometry.test.ts` completed with exit code 0 using ES2022, ESNext modules and bundler resolution. A warm CPU-only benchmark of 600 geometry updates, including normals and bounds, took 382.58 milliseconds: mean 0.638 milliseconds per update on this sandbox. This does not measure WebGL rendering, texture compositing, mobile devices or integrated playback. No visual QA approval is claimed by the motion specialist.

import {
  BufferGeometry,
  DynamicDrawUsage,
  Float32BufferAttribute,
} from "three";

/** Forward turns go right -> left; reverse turns retrace left -> right. */
export type LeafDirection = 1 | -1;
export interface LeafPoint {
  x: number;
  y: number;
  z: number;
}

// Horizontal subdivisions are essential: this is deforming paper, not a
// plane whose transform rotates around the binding.
export const LEAF_WIDTH_SEGMENTS = 64;
export const LEAF_HEIGHT_SEGMENTS = 24;
const CURL_RADIANS = 0.82;
const CORNER_TWIST_RADIANS = 0.14;

function checkDimensions(width: number, height: number): void {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new RangeError("Leaf width and height must be finite positive numbers.");
  }
}

function unit(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Leaf ${label} must be finite.`);
  }
  return Math.max(0, Math.min(1, value));
}

function turnProgress(progress: number, direction: LeafDirection): number {
  if (direction !== 1 && direction !== -1) {
    throw new RangeError("Leaf direction must be 1 (forward) or -1 (reverse).");
  }
  const p = unit(progress, "progress");
  return direction === -1 ? 1 - p : p;
}

/** Stable sin(x)/x, including the exactly flat endpoint. */
function sinc(x: number): number {
  if (Math.abs(x) < 1e-4) {
    const square = x * x;
    return 1 - square / 6 + (square * square) / 120;
  }
  return Math.sin(x) / x;
}

interface CurlFrame {
  q: number;
  rootAngle: number;
  angleGradient: number;
  twist: number;
}

function curlFrame(q: number): CurlFrame {
  // Envelope and bend vanish at either rest pose. Maximum bow occurs around
  // midturn. The twist is deliberately restrained rather than a floppy wave.
  const envelope = Math.sin(Math.PI * q);
  const bend = CURL_RADIANS * envelope;
  return {
    q,
    rootAngle: Math.PI * q - bend,
    angleGradient: 2 * bend,
    twist: CORNER_TWIST_RADIANS * envelope,
  };
}

function pointInFrame(
  width: number,
  height: number,
  u: number,
  v: number,
  frame: CurlFrame,
): LeafPoint {
  const y = (v - 0.5) * height;
  // Explicit rest poses avoid tiny sin(pi) offsets at the layer boundaries.
  if (u === 0) return { x: 0, y, z: 0 };
  if (frame.q === 0) return { x: width * u, y, z: 0 };
  if (frame.q === 1) return { x: -width * u, y, z: 0 };

  // At each height, integrate theta(t) = rootAngle + gradient * t
  // for t in [0,u]. This preserves the row's paper arc length exactly.
  // Variation across v makes a corner lead and produces a true 3D surface.
  const gradient = frame.angleGradient + frame.twist * (2 * v - 1);
  const halfArc = gradient * u * 0.5;
  const middleAngle = frame.rootAngle + halfArc;
  const chord = width * u * sinc(halfArc);
  return {
    x: chord * Math.cos(middleAngle),
    y,
    z: chord * Math.sin(middleAngle),
  };
}

/**
 * Pure normalized-coordinate paper position. u=0 is the binding; u=1 is the
 * free edge. v=0 is the bottom; v=1 is the top. z=0 is the sheet's local base.
 * Forward progress 0/1 is flat right/left. For direction=-1 it is left/right.
 * Finite normalized inputs/progress are clamped, allowing safe timeline seeks.
 * The scene owns the small positive layer offset via mesh.position.z.
 */
export function leafPoint(
  width: number,
  height: number,
  u: number,
  v: number,
  progress: number,
  direction: LeafDirection = 1,
): LeafPoint {
  checkDimensions(width, height);
  const q = turnProgress(progress, direction);
  return pointInFrame(width, height, unit(u, "u"), unit(v, "v"), curlFrame(q));
}

/**
 * Indexed, continuous-UV paper surface: local x=[0,width], y=[-h/2,h/2].
 * At rest on the right the triangles wind counterclockwise towards +z.
 * Share this geometry between FrontSide and BackSide meshes for two page
 * textures. Geometry winding is never flipped during a turn.
 */
export function createLeafGeometry(width: number, height: number): BufferGeometry {
  checkDimensions(width, height);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const columns = LEAF_WIDTH_SEGMENTS + 1;

  for (let row = 0; row <= LEAF_HEIGHT_SEGMENTS; row++) {
    const v = row / LEAF_HEIGHT_SEGMENTS;
    for (let column = 0; column <= LEAF_WIDTH_SEGMENTS; column++) {
      const u = column / LEAF_WIDTH_SEGMENTS;
      positions.push(width * u, (v - 0.5) * height, 0);
      uvs.push(u, v);
    }
  }
  for (let row = 0; row < LEAF_HEIGHT_SEGMENTS; row++) {
    for (let column = 0; column < LEAF_WIDTH_SEGMENTS; column++) {
      const a = row * columns + column;
      const b = a + 1;
      const c = a + columns;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new BufferGeometry();
  geometry.name = "Flexible diary leaf";
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(positions, 3).setUsage(DynamicDrawUsage),
  );
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.setAttribute(
    "normal",
    new Float32BufferAttribute(new Float32Array(positions.length), 3).setUsage(DynamicDrawUsage),
  );
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Deform in place without replacing a mesh, its UVs, its indices or textures.
 * No clock/RAF/easing is hidden here: identical progress means identical paper,
 * so the scene can pause or seek even halfway through a turn.
 */
export function updateLeafGeometry(
  geometry: BufferGeometry,
  width: number,
  height: number,
  progress: number,
  direction: LeafDirection = 1,
): void {
  checkDimensions(width, height);
  const frame = curlFrame(turnProgress(progress, direction));
  const positions = geometry.getAttribute("position");
  const uvs = geometry.getAttribute("uv");
  if (!positions || !uvs || positions.itemSize !== 3 || uvs.itemSize !== 2 || positions.count !== uvs.count) {
    throw new TypeError("Leaf geometry needs matching position and normalized uv attributes.");
  }

  for (let index = 0; index < positions.count; index++) {
    const point = pointInFrame(width, height, uvs.getX(index), uvs.getY(index), frame);
    positions.setXYZ(index, point.x, point.y, point.z);
  }
  positions.needsUpdate = true;
  // The actual bent surface, not the flat rest pose, must catch side light.
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

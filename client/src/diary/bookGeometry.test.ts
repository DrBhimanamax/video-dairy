import { describe, expect, it } from "vitest";
import {
  createLeafGeometry,
  leafPoint,
  LEAF_HEIGHT_SEGMENTS,
  LEAF_WIDTH_SEGMENTS,
  updateLeafGeometry,
  type LeafPoint,
} from "./bookGeometry";

const width = 3;
const height = 4;
const coordinates = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];

function subtract(a: LeafPoint, b: LeafPoint): LeafPoint {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross(a: LeafPoint, b: LeafPoint): LeafPoint {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function dot(a: LeafPoint, b: LeafPoint): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function distance(a: LeafPoint, b: LeafPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

describe("leafPoint physical paper path", () => {
  it("is exactly flat right at p=0 and exactly flat left at p=1", () => {
    for (const u of coordinates) {
      for (const v of coordinates) {
        expect(leafPoint(width, height, u, v, 0)).toEqual({
          x: width * u,
          y: (v - 0.5) * height,
          z: 0,
        });
        expect(leafPoint(width, height, u, v, 1)).toEqual({
          x: u === 0 ? 0 : -width * u,
          y: (v - 0.5) * height,
          z: 0,
        });
      }
    }
  });

  it("fixes every binding vertex throughout both turn directions", () => {
    for (let frame = 0; frame <= 100; frame++) {
      for (const v of coordinates) {
        for (const direction of [1, -1] as const) {
          expect(leafPoint(width, height, 0, v, frame / 100, direction)).toEqual({
            x: 0,
            y: (v - 0.5) * height,
            z: 0,
          });
        }
      }
    }
  });

  it("makes a bowed, nonplanar sheet at midpoint, not a rigid rotated rectangle", () => {
    const a = leafPoint(width, height, 0, 0, 0.5);
    const b = leafPoint(width, height, 1, 0, 0.5);
    const c = leafPoint(width, height, 0, 1, 0.5);
    const d = leafPoint(width, height, 0.5, 0.5, 0.5);
    const tripleProduct = dot(cross(subtract(b, a), subtract(c, a)), subtract(d, a));
    expect(Math.abs(tripleProduct)).toBeGreaterThan(width * width * height * 0.01);
    // Middle of the width bows out of the tip-to-spine straight chord.
    const tip = leafPoint(width, height, 1, 0.5, 0.5);
    const midpoint = leafPoint(width, height, 0.5, 0.5, 0.5);
    expect(Math.abs(midpoint.x - tip.x * 0.5)).toBeGreaterThan(width * 0.1);
    expect(tip.z).toBeGreaterThan(width * 0.8);
    // The top corner leads; both edges cannot belong to one rigid plane.
    const top = leafPoint(width, height, 1, 1, 0.5);
    const bottom = leafPoint(width, height, 1, 0, 0.5);
    expect(bottom.x - top.x).toBeGreaterThan(width * 0.05);
  });

  it("lifts gently, peaks near midturn and settles on either rest plane", () => {
    const early = leafPoint(width, height, 1, 0.5, 0.25);
    const middle = leafPoint(width, height, 1, 0.5, 0.5);
    const late = leafPoint(width, height, 1, 0.5, 0.75);
    expect(early.x).toBeGreaterThan(0);
    expect(late.x).toBeLessThan(0);
    expect(middle.z).toBeGreaterThan(early.z);
    expect(middle.z).toBeGreaterThan(late.z);
    expect(early.z).toBeCloseTo(late.z, 12);
    expect(leafPoint(width, height, 1, 0.5, 0).z).toBe(0);
    expect(leafPoint(width, height, 1, 0.5, 1).z).toBe(0);
  });

  it("preserves each horizontal paper row's arc length", () => {
    for (const p of [0.1, 0.5, 0.9]) {
      for (const v of [0, 0.5, 1]) {
        let length = 0;
        let previous = leafPoint(width, height, 0, v, p);
        for (let step = 1; step <= 512; step++) {
          const next = leafPoint(width, height, step / 512, v, p);
          length += distance(previous, next);
          previous = next;
        }
        expect(length).toBeCloseTo(width, 5);
      }
    }
  });

  it("is finite, above its local rest plane and bounded for the entire turn", () => {
    for (let frame = 0; frame <= 100; frame++) {
      for (const u of coordinates) {
        for (const v of coordinates) {
          const point = leafPoint(width, height, u, v, frame / 100);
          expect(Number.isFinite(point.x)).toBe(true);
          expect(Number.isFinite(point.y)).toBe(true);
          expect(Number.isFinite(point.z)).toBe(true);
          expect(point.z).toBeGreaterThanOrEqual(0);
          expect(Math.hypot(point.x, point.z)).toBeLessThanOrEqual(width * u + 1e-12);
          expect(point.y).toBe((v - 0.5) * height);
        }
      }
    }
  });

  it("retraces exactly for reverse navigation and clamps finite timeline overshoot", () => {
    for (const p of coordinates) {
      for (const u of coordinates) {
        for (const v of coordinates) {
          expect(leafPoint(width, height, u, v, p, -1)).toEqual(
            leafPoint(width, height, u, v, 1 - p),
          );
        }
      }
    }
    expect(leafPoint(width, height, 1, 0.5, -2)).toEqual(leafPoint(width, height, 1, 0.5, 0));
    expect(leafPoint(width, height, 1, 0.5, 2)).toEqual(leafPoint(width, height, 1, 0.5, 1));
  });

  it("rejects invalid dimensions and nonfinite progress rather than emitting corrupt vertices", () => {
    expect(() => leafPoint(0, height, 0.5, 0.5, 0.5)).toThrow(RangeError);
    expect(() => leafPoint(width, -1, 0.5, 0.5, 0.5)).toThrow(RangeError);
    expect(() => leafPoint(width, height, 0.5, 0.5, NaN)).toThrow(RangeError);
    expect(() => leafPoint(width, height, Infinity, 0.5, 0.5)).toThrow(RangeError);
  });
});

describe("Three.js leaf mesh", () => {
  it("has a dense indexed grid with continuous proportional UVs", () => {
    const geometry = createLeafGeometry(width, height);
    const positions = geometry.getAttribute("position");
    const uvs = geometry.getAttribute("uv");
    expect(LEAF_WIDTH_SEGMENTS).toBeGreaterThanOrEqual(48);
    expect(positions.count).toBe((LEAF_WIDTH_SEGMENTS + 1) * (LEAF_HEIGHT_SEGMENTS + 1));
    expect(uvs.count).toBe(positions.count);
    expect(geometry.getIndex()!.count).toBe(LEAF_WIDTH_SEGMENTS * LEAF_HEIGHT_SEGMENTS * 6);
    for (let index = 0; index < positions.count; index++) {
      expect(positions.getX(index)).toBeCloseTo(width * uvs.getX(index), 6);
      expect(positions.getY(index)).toBeCloseTo((uvs.getY(index) - 0.5) * height, 6);
      expect(positions.getZ(index)).toBe(0);
    }
    geometry.dispose();
  });

  it("winds towards +z on the right and recomputes normals towards -z on the left", () => {
    const geometry = createLeafGeometry(width, height);
    const normals = geometry.getAttribute("normal");
    for (let index = 0; index < normals.count; index++) {
      expect(normals.getZ(index)).toBeCloseTo(1, 6);
    }
    updateLeafGeometry(geometry, width, height, 1);
    for (let index = 0; index < normals.count; index++) {
      expect(normals.getZ(index)).toBeCloseTo(-1, 6);
    }
    geometry.dispose();
  });

  it("updates in place, keeps spine/UV/index identities and supports a paused pose", () => {
    const geometry = createLeafGeometry(width, height);
    const positions = geometry.getAttribute("position");
    const uvs = geometry.getAttribute("uv");
    const indices = geometry.getIndex();
    const originalUvs = Array.from(uvs.array);
    const originalIndices = Array.from(indices!.array);
    updateLeafGeometry(geometry, width, height, 0.43);
    const pausedPositions = Array.from(positions.array);
    const pausedNormals = Array.from(geometry.getAttribute("normal").array);
    updateLeafGeometry(geometry, width, height, 0.43);
    expect(Array.from(positions.array)).toEqual(pausedPositions);
    expect(Array.from(geometry.getAttribute("normal").array)).toEqual(pausedNormals);
    expect(geometry.getAttribute("position")).toBe(positions);
    expect(geometry.getAttribute("uv")).toBe(uvs);
    expect(geometry.getIndex()).toBe(indices);
    expect(Array.from(uvs.array)).toEqual(originalUvs);
    expect(Array.from(indices!.array)).toEqual(originalIndices);
    for (let row = 0; row <= LEAF_HEIGHT_SEGMENTS; row++) {
      const index = row * (LEAF_WIDTH_SEGMENTS + 1);
      expect(positions.getX(index)).toBe(0);
      expect(positions.getZ(index)).toBe(0);
    }
    geometry.dispose();
  });

  it("matches the pure helper and maintains finite lighting normals and updated bounds", () => {
    const geometry = createLeafGeometry(width, height);
    for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      updateLeafGeometry(geometry, width, height, p);
      const positions = geometry.getAttribute("position");
      const uvs = geometry.getAttribute("uv");
      const normals = geometry.getAttribute("normal");
      for (let index = 0; index < positions.count; index++) {
        const point = leafPoint(width, height, uvs.getX(index), uvs.getY(index), p);
        expect(positions.getX(index)).toBeCloseTo(point.x, 6);
        expect(positions.getY(index)).toBeCloseTo(point.y, 6);
        expect(positions.getZ(index)).toBeCloseTo(point.z, 6);
        const norm = Math.hypot(normals.getX(index), normals.getY(index), normals.getZ(index));
        expect(Number.isFinite(norm)).toBe(true);
        expect(norm).toBeCloseTo(1, 6);
      }
      expect(geometry.boundingBox).not.toBeNull();
      expect(geometry.boundingSphere).not.toBeNull();
      expect(Number.isFinite(geometry.boundingSphere!.radius)).toBe(true);
    }
    geometry.dispose();
  });
});

// ブロック配置のグリッド吸着: 左上ではなくブロック中心をグリッドに乗せる。
// 高さの違うブロック (40 と 48) でも単一ポート (= 中心) の高さが揃い、配線が水平になる。

import { describe, expect, it } from "vitest";

import { getBlockShape } from "../src/lib/blockShapes";
import { GRID_SIZE, snapCenterToGrid, snapNewBlockPosition } from "../src/lib/gridSnap";
import type { FlwModel } from "../src/types/api";

const CONSTANT = "flode.blocks.sources.Constant"; // 既定矩形 72×40
const GAIN = "flode.blocks.mathops.Gain"; // 56×48

function emptyModel(): FlwModel {
  return {
    schema_version: "0.10",
    simulator: { t_end: 1, dt: 0.01, solver: "RK45", rtol: 1e-3, atol: 1e-6, dt_base: null },
    blocks: [],
    connections: [],
    layout: {},
  };
}

describe("snapCenterToGrid", () => {
  it.each([
    [{ x: 0, y: 0 }, { width: 48, height: 48 }],
    [{ x: 13.7, y: 101.2 }, { width: 72, height: 40 }],
    [{ x: -37, y: -5 }, { width: 56, height: 26 }],
  ])("中心がグリッド点に乗る (%o, %o)", (pos, size) => {
    const out = snapCenterToGrid(pos, size);
    expect((out.x + size.width / 2) % GRID_SIZE).toBeCloseTo(0);
    expect((out.y + size.height / 2) % GRID_SIZE).toBeCloseTo(0);
  });

  it("ずれは各軸で半グリッド以内", () => {
    const pos = { x: 123.4, y: 57.9 };
    const out = snapCenterToGrid(pos, { width: 72, height: 40 });
    expect(Math.abs(out.x - pos.x)).toBeLessThanOrEqual(GRID_SIZE / 2);
    expect(Math.abs(out.y - pos.y)).toBeLessThanOrEqual(GRID_SIZE / 2);
  });

  it("高さ 40 と 48 のブロックを近い高さに置くと中心 (= 単一ポート) が一致する", () => {
    const a = snapCenterToGrid({ x: 0, y: 101 }, { width: 72, height: 40 });
    const b = snapCenterToGrid({ x: 200, y: 98 }, { width: 56, height: 48 });
    expect(a.y + 20).toBe(b.y + 24);
  });
});

describe("snapNewBlockPosition", () => {
  it.each([CONSTANT, GAIN])("描画寸法で中心を吸着する (%s)", (type) => {
    const { width, height } = getBlockShape(type);
    const out = snapNewBlockPosition(
      emptyModel(),
      { id: "b", type, params: {} },
      { x: 10.3, y: 33.3 },
    );
    expect(out).toEqual(snapCenterToGrid({ x: 10.3, y: 33.3 }, { width, height }));
  });
});

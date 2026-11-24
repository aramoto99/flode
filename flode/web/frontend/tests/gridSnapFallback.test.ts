// グリッド吸着は補助機能: 寸法の算出 (modelToDiagram) が失敗しても配置は止めず、
// 吸着せずに元の座標を返す。

import { describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/diagramConverter", () => ({
  modelToDiagram: () => {
    throw new Error("boom");
  },
}));

import { newBlockSize, snapNewBlockPosition } from "../src/lib/gridSnap";
import type { FlwModel } from "../src/types/api";

const MODEL: FlwModel = {
  schema_version: "0.10",
  simulator: { t_end: 1, dt: 0.01, solver: "RK45", rtol: 1e-3, atol: 1e-6, dt_base: null },
  blocks: [],
  connections: [],
  layout: {},
};
const BLOCK = { id: "b", type: "flode.blocks.sources.Constant", params: {} };

describe("gridSnap の失敗時フォールバック", () => {
  it("newBlockSize は例外を外に出さず null を返す", () => {
    expect(newBlockSize(MODEL, BLOCK)).toBeNull();
  });

  it("snapNewBlockPosition は元の座標をそのまま返す", () => {
    expect(snapNewBlockPosition(MODEL, BLOCK, { x: 10.3, y: 33.3 })).toEqual({
      x: 10.3,
      y: 33.3,
    });
  });
});

// 複数ポートの縦位置がグリッドに乗らず、配線に 1〜4px の段差が出る不具合の回帰テスト。
// ブロック中心はグリッドに吸着するので、ポートの「中心からの距離」がグリッドの倍数なら
// 別ブロックのポート同士の高さが揃い、配線が水平になる。

import { describe, expect, it } from "vitest";

import { blockSISOPorts } from "../src/lib/autoSplice";
import { GRID_SIZE } from "../src/lib/gridSnap";
import { portCenterY } from "../src/lib/portLayout";

describe("portCenterY", () => {
  it.each([
    // [高さ, ポート数] — 旧実装 (高さを n+1 等分) で段差が出ていた組み合わせ
    [48, 3], // 加算・乗算・除算 3 入力: ±12 → 4px ずれ
    [56, 2], // Mux / Switch 2 入力: ±9.33
    [56, 3], // Mux / Switch 3 入力: ±14
    [64, 2], // Subsystem 2 入力: ±10.67
    [40, 2], // 自作ブロック 2 入力: ±6.67
    [40, 3],
    [48, 2],
    [96, 5],
  ])("高さ %i・%i ポートで中心からの距離がグリッドの倍数", (height, n) => {
    for (let i = 0; i < n; i++) {
      const offset = portCenterY(i, n, height) - height / 2;
      expect(Math.abs(offset % GRID_SIZE)).toBeCloseTo(0);
    }
  });

  it.each([
    [48, 3],
    [56, 2],
    [56, 3],
    [40, 3],
  ])("高さ %i・%i ポートでポートがブロック内に上から順に並ぶ", (height, n) => {
    const ys = Array.from({ length: n }, (_, i) => portCenterY(i, n, height));
    for (let i = 0; i < n; i++) {
      expect(ys[i]).toBeGreaterThan(0);
      expect(ys[i]).toBeLessThan(height);
      if (i > 0) expect(ys[i]).toBeGreaterThan(ys[i - 1]);
    }
  });

  it("単一ポートは中央", () => {
    expect(portCenterY(0, 1, 48)).toBe(24);
    expect(portCenterY(0, 1, 26)).toBe(13);
  });

  it("従来どおり等分配でもグリッドに乗る配置は変えない (48・2 ポート)", () => {
    expect(portCenterY(0, 2, 48)).toBe(16);
    expect(portCenterY(1, 2, 48)).toBe(32);
  });

  it("ブロックに収まらないほどポートが多いときは等分配に戻す", () => {
    const n = 8;
    const height = 40;
    for (let i = 0; i < n; i++) {
      expect(portCenterY(i, n, height)).toBeCloseTo(((i + 1) * height) / (n + 1));
    }
  });
});

describe("自動接続判定のポート座標", () => {
  it("描画と同じ関数でポート位置を求める", () => {
    const ports = blockSISOPorts(
      { id: "g", type: "flode.blocks.mathops.Gain", params: {}, x: 0, y: 0, h: 48 },
      1,
      1,
    );
    expect(ports?.input.y).toBe(portCenterY(0, 1, 48));
  });
});

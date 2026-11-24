// ブロック配置のグリッド吸着。
//
// 左上ではなく **ブロック中心** をグリッドに吸着させる。ポート位置はブロック高さに
// 対する割合で決まる (単一ポートは中心) ため、左上を揃えると高さ 40 と 48 のブロック
// を並べたとき中心が 4px ずれ、配線に小さな段差が残る。中心を揃えれば高さの違う
// ブロック同士でも単一ポートの配線が水平になる。

import type { BlockEntry, FlwModel } from "../types/api";
import { modelToDiagram } from "./diagramConverter";
import type { RegistryIndex } from "./userBlockModel";

/** 吸着グリッドの間隔 (px)。ブロック寸法の 8px モジュール (blockShapes) と揃える。 */
export const GRID_SIZE = 8;

/** ブロックの寸法 (px)。 */
export interface BlockSize {
  width: number;
  height: number;
}

function snap(value: number, grid: number): number {
  return Math.round(value / grid) * grid;
}

/**
 * ブロックの中心がグリッド点に乗るよう左上座標を補正する。
 *
 * @param position - 補正前の左上座標。
 * @param size - ブロックの寸法。
 * @param grid - グリッド間隔 (px)。
 * @returns 中心がグリッドに乗る左上座標。
 */
export function snapCenterToGrid(
  position: { x: number; y: number },
  size: BlockSize,
  grid: number = GRID_SIZE,
): { x: number; y: number } {
  const halfW = size.width / 2;
  const halfH = size.height / 2;
  return {
    x: snap(position.x + halfW, grid) - halfW,
    y: snap(position.y + halfH, grid) - halfH,
  };
}

/**
 * 新規配置するブロック (未接続・未リサイズ) の描画寸法を求める。
 *
 * 寸法は描画と同じ ``modelToDiagram`` で求める (= 寸法規則の single source of truth)。
 * 新規ブロックは未接続で layout の w/h も持たないので、ブロック単体のモデルで変換
 * すれば描画時と同じ寸法になる。
 *
 * @param model - 現在の編集中モデル (simulator 等の付帯情報だけ使う)。
 * @param block - 配置するブロック。
 * @param registry - block registry の索引 (未取得なら undefined)。
 * @param lastSeen - 直前に見たユーザーブロックのメタデータ。
 * @returns 寸法。求まらなければ null (吸着は補助機能なので配置自体は止めない)。
 */
export function newBlockSize(
  model: FlwModel,
  block: BlockEntry,
  registry?: RegistryIndex,
  lastSeen?: RegistryIndex,
): BlockSize | null {
  const single: FlwModel = { ...model, blocks: [block], connections: [], layout: {} };
  try {
    const node = modelToDiagram(single, registry, { lastSeen }).nodes[0];
    if (node?.width === undefined || node.height === undefined) return null;
    return { width: node.width, height: node.height };
  } catch {
    return null;
  }
}

/**
 * 新規配置するブロックの左上座標を、中心がグリッドに乗るよう補正する。
 *
 * @param model - 現在の編集中モデル (simulator 等の付帯情報だけ使う)。
 * @param block - 配置するブロック。
 * @param position - 補正前の左上座標 (ドロップ位置など)。
 * @param registry - block registry の索引 (未取得なら undefined)。
 * @param lastSeen - 直前に見たユーザーブロックのメタデータ。
 * @returns 補正後の左上座標。寸法が求まらなければ ``position`` をそのまま返す。
 */
export function snapNewBlockPosition(
  model: FlwModel,
  block: BlockEntry,
  position: { x: number; y: number },
  registry?: RegistryIndex,
  lastSeen?: RegistryIndex,
): { x: number; y: number } {
  const size = newBlockSize(model, block, registry, lastSeen);
  return size ? snapCenterToGrid(position, size) : position;
}

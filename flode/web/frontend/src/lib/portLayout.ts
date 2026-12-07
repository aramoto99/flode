// ブロック左右辺のポート縦位置 (描画・ポート名ラベル・符号表示・自動接続判定の共通式)。
//
// ブロック中心はグリッドに吸着する (gridSnap.ts) ので、ポートの「中心からの距離」を
// グリッドの倍数にすれば、別ブロックのポート同士の高さが揃い配線が水平になる。
// 高さを n+1 等分する旧配置では 48px・3 ポートで ±12 となり 4px の段差が出ていた。

import { GRID_SIZE } from "./grid";

/**
 * n 個並んだポートのうち i 番目の中心 y 座標 (ブロック上端からの px) を返す。
 *
 * 間隔は等分配 (高さ / (n+1)) に最も近いグリッド倍数とし、ブロック中心に対して
 * 対称に並べる。偶数個のときは中心から ±間隔/2 に来るので、間隔をグリッドの 2 倍の
 * 倍数にする。ポートが多すぎてブロックに収まらないときは等分配に戻す (このときは
 * グリッドから外れ段差が残り得る。例: 高さ 80・6 ポート)。
 *
 * @param i - ポート番号 (0 始まり、上から)。
 * @param n - その辺のポート数。
 * @param height - ブロックの高さ (px、正の値)。
 * @param grid - グリッド間隔 (px)。
 * @returns ポート中心の y 座標 (px)。
 */
export function portCenterY(
  i: number,
  n: number,
  height: number,
  grid: number = GRID_SIZE,
): number {
  if (n <= 1) return height / 2;
  const evenlySpaced = ((i + 1) * height) / (n + 1);
  const step = n % 2 === 0 ? grid * 2 : grid;
  let pitch = Math.round(height / (n + 1) / step) * step;
  // 両端のポートがブロックの上下端に掛からない間隔まで詰める
  while (pitch > 0 && pitch * (n - 1) >= height) pitch -= step;
  if (pitch <= 0) return evenlySpaced;
  return height / 2 + (i - (n - 1) / 2) * pitch;
}

/**
 * ``portCenterY`` をブロック高さに対する百分率で返す (CSS ``top`` 用)。
 *
 * @param i - ポート番号 (0 始まり、上から)。
 * @param n - その辺のポート数。
 * @param height - ブロックの高さ (px、正の値)。
 * @returns ポート中心の位置 (%)。
 */
export function portTopPct(i: number, n: number, height: number): number {
  return (portCenterY(i, n, height) * 100) / height;
}

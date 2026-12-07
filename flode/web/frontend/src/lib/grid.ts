// キャンバスのグリッド間隔。ブロック吸着 (gridSnap.ts) とポート配置 (portLayout.ts) が
// 共有する。描画コンポーネントから読み込んでも余計な依存を引かないよう単独モジュールに置く。

/** 吸着グリッドの間隔 (px)。ブロック寸法の 8px モジュール (blockShapes) と揃える。 */
export const GRID_SIZE = 8;

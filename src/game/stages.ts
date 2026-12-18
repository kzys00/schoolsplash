import type { ArenaObstacle, StageId, StageSpec } from './types';

// 1. アトリエ中庭＆テラス（立体2階層） (64m x 48m, upperFloorY: 3.2)
// 西側アトリエテラス(2F) ↔ 中央噴水広場(段差＆カバー) ↔ 東側カフェテラス(2F)の立体中庭マップ
const CHUO_COURTYARD_OBSTACLES: ArenaObstacle[] = [
  // West Wing: アトリエ棟ピロティー外壁 & アーチ開口
  { id: 'cc-art-wall-nw', kind: 'building_wall', x: -31.4, z: -14.5, width: 1.2, depth: 19, height: 5.4, zone: 'artroom' },
  { id: 'cc-art-wall-sw', kind: 'building_wall', x: -31.4, z: 14.5, width: 1.2, depth: 19, height: 5.4, zone: 'artroom' },
  { id: 'cc-art-col-n', kind: 'pillar', x: -13.5, z: -13.5, width: 1.5, depth: 1.5, height: 4.8, zone: 'artroom' },
  { id: 'cc-art-col-s', kind: 'pillar', x: -13.5, z: 13.5, width: 1.5, depth: 1.5, height: 4.8, zone: 'artroom' },

  // West 2F アトリエテラス (y = 3.2, open underneath at y = 0!)
  { id: 'cc-2f-west', kind: 'upper_floor', x: -18.5, z: 0, width: 10, depth: 20, height: 3.2, baseY: 2.9, climbable: true, zone: 'artroom_2f' },
  { id: 'cc-stairs-wn', kind: 'stairs', x: -18.5, z: -13.5, width: 4.4, depth: 7.0, height: 3.2, baseY: 0, slopeDir: 'pz', climbable: true, zone: 'artroom_2f' },
  { id: 'cc-stairs-ws', kind: 'stairs', x: -18.5, z: 13.5, width: 4.4, depth: 7.0, height: 3.2, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'artroom_2f' },
  { id: 'cc-2f-rail-w', kind: 'wall', x: -13.8, z: 0, width: 0.6, depth: 10, height: 4.1, baseY: 3.2, zone: 'artroom_2f' },
  { id: 'cc-2f-easel-w', kind: 'easel', x: -19.5, z: -4.2, width: 1.5, depth: 1.5, height: 5.0, baseY: 3.2, zone: 'artroom_2f' },

  // West 1F アトリエ＆中庭西側プロップ
  { id: 'cc-desk-wn', kind: 'desk', x: -26, z: -11, width: 3.2, depth: 1.7, height: 1.05, climbable: true, zone: 'artroom' },
  { id: 'cc-desk-ws', kind: 'desk', x: -26, z: 11, width: 3.2, depth: 1.7, height: 1.05, climbable: true, zone: 'artroom' },
  { id: 'cc-easel-1', kind: 'easel', x: -11, z: -8.5, width: 1.6, depth: 1.6, height: 2.0, zone: 'courtyard' },
  { id: 'cc-easel-2', kind: 'easel', x: -11, z: 8.5, width: 1.6, depth: 1.6, height: 2.0, zone: 'courtyard' },

  // Central Plaza (中庭噴水プラザ)
  { id: 'cc-plat-c', kind: 'platform', x: 0, z: 0, width: 5.4, depth: 5.4, height: 0.85, climbable: true, zone: 'courtyard' },
  { id: 'cc-wall-nw', kind: 'wall', x: -5.5, z: -11.5, width: 4.6, depth: 1.2, height: 1.45, zone: 'courtyard' },
  { id: 'cc-wall-se', kind: 'wall', x: 5.5, z: 11.5, width: 4.6, depth: 1.2, height: 1.45, zone: 'courtyard' },
  { id: 'cc-wall-n', kind: 'wall', x: 0, z: -18.5, width: 7.0, depth: 1.8, height: 2.2, zone: 'courtyard' },
  { id: 'cc-wall-s', kind: 'wall', x: 0, z: 18.5, width: 7.0, depth: 1.8, height: 2.2, zone: 'courtyard' },

  // East Wing: カフェテラス 2F デッキ (y = 3.2) & 東中庭
  { id: 'cc-2f-east', kind: 'upper_floor', x: 18.5, z: 0, width: 10, depth: 20, height: 3.2, baseY: 2.9, climbable: true, zone: 'terrace_2f' },
  { id: 'cc-stairs-en', kind: 'stairs', x: 18.5, z: -13.5, width: 4.4, depth: 7.0, height: 3.2, baseY: 0, slopeDir: 'pz', climbable: true, zone: 'terrace_2f' },
  { id: 'cc-stairs-es', kind: 'stairs', x: 18.5, z: 13.5, width: 4.4, depth: 7.0, height: 3.2, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'terrace_2f' },
  { id: 'cc-2f-rail-e', kind: 'wall', x: 13.8, z: 0, width: 0.6, depth: 10, height: 4.1, baseY: 3.2, zone: 'terrace_2f' },

  { id: 'cc-tobi-1', kind: 'tobibako', x: 10.5, z: -7.5, width: 2.6, depth: 2.0, height: 1.35, climbable: true, zone: 'courtyard' },
  { id: 'cc-tobi-2', kind: 'tobibako', x: 10.5, z: 7.5, width: 2.6, depth: 2.0, height: 1.35, climbable: true, zone: 'courtyard' },
  { id: 'cc-cafe-1', kind: 'cafetable', x: -8.5, z: 16.5, width: 2.4, depth: 2.4, height: 1.1, climbable: true, zone: 'courtyard' },
  { id: 'cc-cafe-2', kind: 'cafetable', x: 8.5, z: -16.5, width: 2.4, depth: 2.4, height: 1.1, climbable: true, zone: 'courtyard' },
  { id: 'cc-bench-1', kind: 'bench', x: 26.5, z: -12.5, width: 3.2, depth: 1.4, height: 0.9, climbable: true, zone: 'courtyard' },
  { id: 'cc-bench-2', kind: 'bench', x: 26.5, z: 12.5, width: 3.2, depth: 1.4, height: 0.9, climbable: true, zone: 'courtyard' },
  { id: 'cc-jump-w', kind: 'jump_pad', x: -13.5, z: -7.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'courtyard' },
  { id: 'cc-jump-e', kind: 'jump_pad', x: 13.5, z: 7.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'courtyard' },
];

// 2. 本館校舎＆スカイブリッジ（2階層立体マップ） (68m x 52m, upperFloorY: 3.2)
// 周囲壁＋4つの教室ゾーン＋中央クロス・スカイブリッジ＋4基の階段を配置したオリジナル校舎内マップ
const SCHOOL_BUILDINGS_OBSTACLES: ArenaObstacle[] = [
  // Enclosed Outer Perimeter Walls (Indoor Shell)
  { id: 'sb-outer-n', kind: 'building_wall', x: 0, z: -25.4, width: 68, depth: 1.2, height: 5.8, zone: 'perimeter' },
  { id: 'sb-outer-s', kind: 'building_wall', x: 0, z: 25.4, width: 68, depth: 1.2, height: 5.8, zone: 'perimeter' },
  { id: 'sb-outer-w', kind: 'building_wall', x: -33.4, z: 0, width: 1.2, depth: 49.6, height: 5.8, zone: 'perimeter' },
  { id: 'sb-outer-e', kind: 'building_wall', x: 33.4, z: 0, width: 1.2, depth: 49.6, height: 5.8, zone: 'perimeter' },

  // Wing Dividing Corridor Walls (West / Center Atrium / East) with wide central & side doorways
  { id: 'sb-div-w1', kind: 'building_wall', x: -12, z: -17.5, width: 1.1, depth: 14.5, height: 5.2, zone: 'indoor' },
  { id: 'sb-div-w2', kind: 'building_wall', x: -12, z: 17.5, width: 1.1, depth: 14.5, height: 5.2, zone: 'indoor' },
  { id: 'sb-div-e1', kind: 'building_wall', x: 12, z: -17.5, width: 1.1, depth: 14.5, height: 5.2, zone: 'indoor' },
  { id: 'sb-div-e2', kind: 'building_wall', x: 12, z: 17.5, width: 1.1, depth: 14.5, height: 5.2, zone: 'indoor' },

  // Classroom Partition Walls
  { id: 'sb-room-nw', kind: 'building_wall', x: -20, z: -8.0, width: 7.5, depth: 1.0, height: 3.1, zone: 'indoor' },
  { id: 'sb-room-sw', kind: 'building_wall', x: -20, z: 8.0, width: 7.5, depth: 1.0, height: 3.1, zone: 'indoor' },
  { id: 'sb-room-ne', kind: 'building_wall', x: 20, z: -8.0, width: 7.5, depth: 1.0, height: 3.1, zone: 'indoor' },
  { id: 'sb-room-se', kind: 'building_wall', x: 20, z: 8.0, width: 7.5, depth: 1.0, height: 3.1, zone: 'indoor' },

  // --- 2F Upper Floors & Cross Skybridges (y = 3.2, walk freely underneath at y = 0!) ---
  { id: 'sb-2f-west-n', kind: 'upper_floor', x: -21.5, z: -16, width: 17, depth: 10, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },
  { id: 'sb-2f-west-s', kind: 'upper_floor', x: -21.5, z: 16, width: 17, depth: 10, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },
  { id: 'sb-2f-east-n', kind: 'upper_floor', x: 21.5, z: -16, width: 17, depth: 10, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },
  { id: 'sb-2f-east-s', kind: 'upper_floor', x: 21.5, z: 16, width: 17, depth: 10, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },
  // 2F North/South Bridges & Central Atrium Deck
  { id: 'sb-2f-bridge-n', kind: 'upper_floor', x: 0, z: -16, width: 26, depth: 6.0, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },
  { id: 'sb-2f-bridge-s', kind: 'upper_floor', x: 0, z: 16, width: 26, depth: 6.0, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },
  { id: 'sb-2f-commons', kind: 'upper_floor', x: 0, z: 0, width: 11, depth: 26, height: 3.2, baseY: 2.9, climbable: true, zone: '2f' },

  // 4 Wide Staircases connecting 1F <-> 2F
  { id: 'sb-stairs-cn', kind: 'stairs', x: 0, z: -19.8, width: 4.6, depth: 7.4, height: 3.2, baseY: 0, slopeDir: 'pz', climbable: true, zone: 'stairs' },
  { id: 'sb-stairs-cs', kind: 'stairs', x: 0, z: 19.8, width: 4.6, depth: 7.4, height: 3.2, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'stairs' },
  { id: 'sb-stairs-w', kind: 'stairs', x: -26, z: -7.5, width: 4.2, depth: 7.0, height: 3.2, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'stairs' },
  { id: 'sb-stairs-e', kind: 'stairs', x: 26, z: 7.5, width: 4.2, depth: 7.0, height: 3.2, baseY: 0, slopeDir: 'pz', climbable: true, zone: 'stairs' },

  // 2F Balcony Railings & Classroom Desks
  { id: 'sb-2f-rail-n', kind: 'wall', x: 0, z: -13.3, width: 12, depth: 0.6, height: 4.1, baseY: 3.2, zone: '2f' },
  { id: 'sb-2f-rail-s', kind: 'wall', x: 0, z: 13.3, width: 12, depth: 0.6, height: 4.1, baseY: 3.2, zone: '2f' },
  { id: 'sb-2f-desk-w', kind: 'desk', x: -20, z: -16, width: 3.0, depth: 1.5, height: 4.15, baseY: 3.2, climbable: true, zone: '2f' },
  { id: 'sb-2f-desk-e', kind: 'desk', x: 20, z: 16, width: 3.0, depth: 1.5, height: 4.15, baseY: 3.2, climbable: true, zone: '2f' },

  // 1F Classroom Props
  { id: 'sb-bb-w1', kind: 'blackboard', x: -31.8, z: -15, width: 0.7, depth: 4.5, height: 2.2, zone: 'indoor' },
  { id: 'sb-bb-e1', kind: 'blackboard', x: 31.8, z: 15, width: 0.7, depth: 4.5, height: 2.2, zone: 'indoor' },
  { id: 'sb-desk-1', kind: 'desk', x: -17, z: -16, width: 3.2, depth: 1.6, height: 1.0, climbable: true, zone: 'indoor' },
  { id: 'sb-desk-2', kind: 'desk', x: -17, z: 16, width: 3.2, depth: 1.6, height: 1.0, climbable: true, zone: 'indoor' },
  { id: 'sb-desk-3', kind: 'desk', x: 17, z: -16, width: 3.2, depth: 1.6, height: 1.0, climbable: true, zone: 'indoor' },
  { id: 'sb-desk-4', kind: 'desk', x: 17, z: 16, width: 3.2, depth: 1.6, height: 1.0, climbable: true, zone: 'indoor' },
  { id: 'sb-lock-n', kind: 'locker', x: -6.5, z: -23.6, width: 5.5, depth: 1.1, height: 1.8, zone: 'indoor' },
  { id: 'sb-lock-s', kind: 'locker', x: 6.5, z: 23.6, width: 5.5, depth: 1.1, height: 1.8, zone: 'indoor' },
  { id: 'sb-plat-c', kind: 'platform', x: 0, z: 0, width: 4.2, depth: 4.2, height: 0.75, climbable: true, zone: 'indoor' },
  { id: 'sb-jump-w', kind: 'jump_pad', x: -8.5, z: 0, width: 2.4, depth: 2.4, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'indoor' },
  { id: 'sb-jump-e', kind: 'jump_pad', x: 8.5, z: 0, width: 2.4, depth: 2.4, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'indoor' },
];

// 3. アリーナ体育館＆ステージ（2Fギャラリー・立体コート） (64m x 48m, upperFloorY: 3.0)
const GYM_HALL_OBSTACLES: ArenaObstacle[] = [
  // Enclosed Arena Perimeter Walls
  { id: 'gym-wall-n', kind: 'building_wall', x: 0, z: -23.4, width: 64, depth: 1.2, height: 6.2, zone: 'gym' },
  { id: 'gym-wall-s', kind: 'building_wall', x: 0, z: 23.4, width: 64, depth: 1.2, height: 6.2, zone: 'gym' },
  { id: 'gym-wall-w', kind: 'building_wall', x: -31.4, z: 0, width: 1.2, depth: 45.6, height: 6.2, zone: 'gym' },
  { id: 'gym-wall-e', kind: 'building_wall', x: 31.4, z: 0, width: 1.2, depth: 45.6, height: 6.2, zone: 'gym' },

  // North & South 2F Spectator Galleries (Upper Floor y = 3.0)
  { id: 'gym-2f-north', kind: 'upper_floor', x: 0, z: -18.5, width: 38, depth: 8.0, height: 3.0, baseY: 2.7, climbable: true, zone: 'gym_2f' },
  { id: 'gym-stairs-nw', kind: 'stairs', x: -22.5, z: -18.5, width: 7.0, depth: 5.0, height: 3.0, baseY: 0, slopeDir: 'px', climbable: true, zone: 'gym_2f' },
  { id: 'gym-stairs-ne', kind: 'stairs', x: 22.5, z: -18.5, width: 7.0, depth: 5.0, height: 3.0, baseY: 0, slopeDir: 'nx', climbable: true, zone: 'gym_2f' },
  { id: 'gym-2f-rail-n', kind: 'wall', x: 0, z: -14.8, width: 28, depth: 0.6, height: 3.9, baseY: 3.0, zone: 'gym_2f' },

  { id: 'gym-2f-south', kind: 'upper_floor', x: 0, z: 18.5, width: 32, depth: 7.5, height: 3.0, baseY: 2.7, climbable: true, zone: 'gym_2f' },
  { id: 'gym-stairs-sw', kind: 'stairs', x: -19.5, z: 18.5, width: 7.0, depth: 4.8, height: 3.0, baseY: 0, slopeDir: 'px', climbable: true, zone: 'gym_2f' },
  { id: 'gym-stairs-se', kind: 'stairs', x: 19.5, z: 18.5, width: 7.0, depth: 4.8, height: 3.0, baseY: 0, slopeDir: 'nx', climbable: true, zone: 'gym_2f' },

  // Center Raised Performance Stage & Dual Ramps
  { id: 'gym-stage-c', kind: 'platform', x: 0, z: 0, width: 8.0, depth: 11.0, height: 1.25, climbable: true, zone: 'gym' },
  { id: 'gym-stage-ramp-w', kind: 'stairs', x: -6.0, z: 0, width: 4.0, depth: 5.2, height: 1.25, baseY: 0, slopeDir: 'px', climbable: true, zone: 'gym' },
  { id: 'gym-stage-ramp-e', kind: 'stairs', x: 6.0, z: 0, width: 4.0, depth: 5.2, height: 1.25, baseY: 0, slopeDir: 'nx', climbable: true, zone: 'gym' },

  // Symmetrical Basketball Hoops, Bleachers & Vaulting Boxes
  { id: 'gym-hoop-w', kind: 'goal', x: -24.5, z: 0, width: 1.6, depth: 2.6, height: 4.0, zone: 'gym' },
  { id: 'gym-hoop-e', kind: 'goal', x: 24.5, z: 0, width: 1.6, depth: 2.6, height: 4.0, zone: 'gym' },
  { id: 'gym-bleach-nw', kind: 'bleacher', x: -13, z: -11, width: 9.0, depth: 3.4, height: 1.25, climbable: true, zone: 'gym' },
  { id: 'gym-bleach-se', kind: 'bleacher', x: 13, z: 11, width: 9.0, depth: 3.4, height: 1.25, climbable: true, zone: 'gym' },
  { id: 'gym-tobi-1', kind: 'tobibako', x: -13, z: 8, width: 2.8, depth: 2.0, height: 1.35, climbable: true, zone: 'gym' },
  { id: 'gym-tobi-2', kind: 'tobibako', x: 13, z: -8, width: 2.8, depth: 2.0, height: 1.35, climbable: true, zone: 'gym' },
  { id: 'gym-wall-w1', kind: 'wall', x: -10, z: -2.5, width: 1.2, depth: 4.6, height: 1.45, zone: 'gym' },
  { id: 'gym-wall-e1', kind: 'wall', x: 10, z: 2.5, width: 1.2, depth: 4.6, height: 1.45, zone: 'gym' },
  { id: 'gym-jump-nw', kind: 'jump_pad', x: -16.5, z: -12.0, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.2, zone: 'gym' },
  { id: 'gym-jump-se', kind: 'jump_pad', x: 16.5, z: 12.0, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.2, zone: 'gym' },
];

// 4. スポーツパーク＆コート (68m x 50m, upperFloorY: 2.8)
const CAMPUS_GROUNDS_OBSTACLES: ArenaObstacle[] = [
  // North-West & South-East Symmetrical Club House Viewing Decks (y = 2.8)
  { id: 'gr-club-nw', kind: 'upper_floor', x: -21, z: -18.5, width: 14, depth: 8, height: 2.8, baseY: 2.5, climbable: true, zone: 'club_2f' },
  { id: 'gr-stairs-nw', kind: 'stairs', x: -11, z: -18.5, width: 6.0, depth: 4.4, height: 2.8, baseY: 0, slopeDir: 'nx', climbable: true, zone: 'club_2f' },
  { id: 'gr-rail-nw', kind: 'wall', x: -21, z: -14.8, width: 12, depth: 0.6, height: 3.7, baseY: 2.8, zone: 'club_2f' },

  { id: 'gr-club-se', kind: 'upper_floor', x: 21, z: 18.5, width: 14, depth: 8, height: 2.8, baseY: 2.5, climbable: true, zone: 'club_2f' },
  { id: 'gr-stairs-se', kind: 'stairs', x: 11, z: 18.5, width: 6.0, depth: 4.4, height: 2.8, baseY: 0, slopeDir: 'px', climbable: true, zone: 'club_2f' },
  { id: 'gr-rail-se', kind: 'wall', x: 21, z: 14.8, width: 12, depth: 0.6, height: 3.7, baseY: 2.8, zone: 'club_2f' },

  // Twin Sport Court Nets
  { id: 'gr-net-n', kind: 'net', x: 0, z: -11.5, width: 1.0, depth: 10.5, height: 1.15, zone: 'grounds' },
  { id: 'gr-net-s', kind: 'net', x: 0, z: 11.5, width: 1.0, depth: 10.5, height: 1.15, zone: 'grounds' },

  // Dugout Benches & Spectator Stands
  { id: 'gr-bench-w', kind: 'bench', x: -20, z: 14, width: 4.5, depth: 1.5, height: 0.9, climbable: true, zone: 'grounds' },
  { id: 'gr-bench-e', kind: 'bench', x: 20, z: -14, width: 4.5, depth: 1.5, height: 0.9, climbable: true, zone: 'grounds' },
  { id: 'gr-bleach-n', kind: 'bleacher', x: 15, z: -20.5, width: 13, depth: 4.0, height: 1.35, climbable: true, zone: 'grounds' },
  { id: 'gr-bleach-s', kind: 'bleacher', x: -15, z: 20.5, width: 13, depth: 4.0, height: 1.35, climbable: true, zone: 'grounds' },

  // Central Pavilion Mound & Cover Barriers
  { id: 'gr-mound', kind: 'platform', x: 0, z: 0, width: 5.8, depth: 5.8, height: 0.75, climbable: true, zone: 'grounds' },
  { id: 'gr-wall-w', kind: 'wall', x: -11.5, z: 0, width: 1.3, depth: 5.4, height: 1.45, zone: 'grounds' },
  { id: 'gr-wall-e', kind: 'wall', x: 11.5, z: 0, width: 1.3, depth: 5.4, height: 1.45, zone: 'grounds' },
  { id: 'gr-tobi-n', kind: 'tobibako', x: -10.5, z: -9.5, width: 2.6, depth: 2.0, height: 1.3, climbable: true, zone: 'grounds' },
  { id: 'gr-tobi-s', kind: 'tobibako', x: 10.5, z: 9.5, width: 2.6, depth: 2.0, height: 1.3, climbable: true, zone: 'grounds' },
  { id: 'gr-jump-nw', kind: 'jump_pad', x: -17.5, z: -11.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.0, zone: 'grounds' },
  { id: 'gr-jump-se', kind: 'jump_pad', x: 17.5, z: 11.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.0, zone: 'grounds' },
];

// 5. あおば学園オールキャンパス（巨大立体統合マップ） (108m x 80m, upperFloorY: 3.4)
// オリジナルの学園キャンパス全体図:
// - West: アトリエ＆メディア校舎 (1F/2Fバルコニー + 階段)
// - North-West: カフェプロムナード＆屋外テラス
// - North-East: スポーツパーク＆テニスコート
// - South-West: ライブラリー＆サイエンス棟 (1F/2Fデッキ)
// - East: アリーナ体育館 (2F観客席 + ステージ) & 本館タワー棟 + 2F連絡スカイブリッジ
const MEGA_CAMPUS_OBSTACLES: ArenaObstacle[] = [
  // --- 1. 西ウイング：アトリエ＆メディア校舎 (x in [-50, -16], z in [-8, 22]) ---
  { id: 'mc-west-w', kind: 'building_wall', x: -50.4, z: 7, width: 1.2, depth: 26, height: 5.8, zone: 'west_hall' },
  { id: 'mc-west-n1', kind: 'building_wall', x: -41, z: -6.5, width: 18, depth: 1.2, height: 5.2, zone: 'west_hall' },
  { id: 'mc-west-n2', kind: 'building_wall', x: -22, z: -6.5, width: 11, depth: 1.2, height: 5.2, zone: 'west_hall' },
  { id: 'mc-west-s1', kind: 'building_wall', x: -42, z: 20, width: 16, depth: 1.2, height: 5.2, zone: 'west_hall' },
  { id: 'mc-west-e1', kind: 'building_wall', x: -16, z: -1, width: 1.2, depth: 9, height: 5.0, zone: 'west_hall' },
  { id: 'mc-west-e2', kind: 'building_wall', x: -16, z: 15, width: 1.2, depth: 9, height: 5.0, zone: 'west_hall' },
  // 2F アトリエデッキ
  { id: 'mc-west-2f', kind: 'upper_floor', x: -33, z: 7, width: 22, depth: 13, height: 3.4, baseY: 3.1, climbable: true, zone: 'west_2f' },
  { id: 'mc-west-stairs', kind: 'stairs', x: -46.5, z: 7, width: 6.5, depth: 4.8, height: 3.4, baseY: 0, slopeDir: 'px', climbable: true, zone: 'west_2f' },
  { id: 'mc-west-2f-rail', kind: 'wall', x: -22.3, z: 7, width: 0.6, depth: 11, height: 4.3, baseY: 3.4, zone: 'west_2f' },
  { id: 'mc-west-desk1', kind: 'desk', x: -37, z: 1.5, width: 3.5, depth: 1.8, height: 1.05, climbable: true, zone: 'west_hall' },
  { id: 'mc-west-desk2', kind: 'desk', x: -37, z: 12.5, width: 3.5, depth: 1.8, height: 1.05, climbable: true, zone: 'west_hall' },
  { id: 'mc-west-easel', kind: 'easel', x: -27, z: -2, width: 1.6, depth: 1.6, height: 1.95, zone: 'west_hall' },
  { id: 'mc-west-bb', kind: 'blackboard', x: -48, z: 1, width: 0.7, depth: 4.6, height: 2.2, zone: 'west_hall' },

  // --- 2. 南エリア：ライブラリー＆サイエンス棟 (x in [-34, 8], z in [23, 39]) ---
  { id: 'mc-south-w', kind: 'building_wall', x: -34, z: 30.8, width: 1.2, depth: 15.6, height: 5.4, zone: 'library' },
  { id: 'mc-south-e', kind: 'building_wall', x: 8, z: 30.8, width: 1.2, depth: 15.6, height: 5.4, zone: 'library' },
  { id: 'mc-south-s', kind: 'building_wall', x: -13, z: 38.8, width: 43.2, depth: 1.2, height: 5.6, zone: 'library' },
  { id: 'mc-south-n1', kind: 'building_wall', x: -26.5, z: 23.2, width: 14, depth: 1.2, height: 4.6, zone: 'library' },
  { id: 'mc-south-n2', kind: 'building_wall', x: 1.5, z: 23.2, width: 12, depth: 1.2, height: 4.6, zone: 'library' },
  { id: 'mc-south-2f', kind: 'upper_floor', x: -15, z: 31.2, width: 20, depth: 9, height: 3.4, baseY: 3.1, climbable: true, zone: 'library_2f' },
  { id: 'mc-south-stairs', kind: 'stairs', x: -1.5, z: 31.2, width: 7.0, depth: 4.6, height: 3.4, baseY: 0, slopeDir: 'nx', climbable: true, zone: 'library_2f' },
  { id: 'mc-south-desk', kind: 'desk', x: -24, z: 28.5, width: 3.2, depth: 1.6, height: 1.0, climbable: true, zone: 'library' },
  { id: 'mc-south-lock', kind: 'locker', x: -15, z: 37.2, width: 7.0, depth: 1.2, height: 1.8, zone: 'library' },

  // --- 3. 東ウイング：本館校舎＆スカイブリッジ (x in [18, 52], z in [-4, 34]) ---
  { id: 'mc-east-e', kind: 'building_wall', x: 51.8, z: 14.5, width: 1.2, depth: 38, height: 6.0, zone: 'main_hall' },
  { id: 'mc-east-s', kind: 'building_wall', x: 35, z: 34, width: 34.8, depth: 1.2, height: 5.6, zone: 'main_hall' },
  { id: 'mc-east-w1', kind: 'building_wall', x: 18.5, z: -1.0, width: 1.2, depth: 7, height: 5.2, zone: 'main_hall' },
  { id: 'mc-east-w2', kind: 'building_wall', x: 18.5, z: 22.5, width: 1.2, depth: 17, height: 5.2, zone: 'main_hall' },
  { id: 'mc-east-div', kind: 'building_wall', x: 35, z: 14, width: 18, depth: 1.1, height: 3.2, zone: 'main_hall' },
  { id: 'mc-east-2f', kind: 'upper_floor', x: 35, z: 12, width: 18, depth: 24, height: 3.4, baseY: 3.1, climbable: true, zone: 'main_2f' },
  { id: 'mc-east-stairs', kind: 'stairs', x: 35, z: 28, width: 4.8, depth: 8.0, height: 3.4, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'main_2f' },
  { id: 'mc-east-gym-bridge', kind: 'upper_floor', x: 35, z: -6.25, width: 7.5, depth: 12.5, height: 3.4, baseY: 3.1, climbable: true, zone: 'main_2f' },
  { id: 'mc-east-2f-rail', kind: 'wall', x: 26.3, z: 16.2, width: 0.6, depth: 11.0, height: 4.3, baseY: 3.4, zone: 'main_2f' },
  { id: 'mc-east-desk1', kind: 'desk', x: 31, z: 4, width: 3.4, depth: 1.7, height: 1.05, climbable: true, zone: 'main_hall' },
  { id: 'mc-east-desk2', kind: 'desk', x: 43, z: 22, width: 3.4, depth: 1.7, height: 1.05, climbable: true, zone: 'main_hall' },
  { id: 'mc-east-bb', kind: 'blackboard', x: 49.5, z: 4, width: 0.7, depth: 4.6, height: 2.2, zone: 'main_hall' },

  // --- 4. 北東：アリーナ体育館 (x in [16, 52], z in [-38, -12]) ---
  { id: 'mc-gym-n', kind: 'building_wall', x: 34, z: -38.4, width: 36.8, depth: 1.2, height: 6.2, zone: 'gym' },
  { id: 'mc-gym-e', kind: 'building_wall', x: 51.8, z: -25.4, width: 1.2, depth: 24.8, height: 6.2, zone: 'gym' },
  { id: 'mc-gym-w1', kind: 'building_wall', x: 16.5, z: -32.3, width: 1.2, depth: 11, height: 5.4, zone: 'gym' },
  { id: 'mc-gym-s1', kind: 'building_wall', x: 23.5, z: -12.5, width: 14, depth: 1.2, height: 5.2, zone: 'gym' },
  { id: 'mc-gym-s2', kind: 'building_wall', x: 45.2, z: -12.5, width: 12, depth: 1.2, height: 5.2, zone: 'gym' },
  { id: 'mc-gym-2f', kind: 'upper_floor', x: 35, z: -32.5, width: 22, depth: 8, height: 3.4, baseY: 3.1, climbable: true, zone: 'gym_2f' },
  { id: 'mc-gym-stairs', kind: 'stairs', x: 20.5, z: -32.5, width: 7.0, depth: 4.6, height: 3.4, baseY: 0, slopeDir: 'px', climbable: true, zone: 'gym_2f' },
  { id: 'mc-gym-stage', kind: 'platform', x: 46, z: -24, width: 7.5, depth: 14, height: 1.3, climbable: true, zone: 'gym' },
  { id: 'mc-gym-hoop', kind: 'goal', x: 41.5, z: -24, width: 1.6, depth: 2.6, height: 4.0, zone: 'gym' },
  { id: 'mc-gym-tobi', kind: 'tobibako', x: 29, z: -22, width: 2.8, depth: 2.0, height: 1.35, climbable: true, zone: 'gym' },

  // --- 5. 北西：カフェテラス＆スポーツパーク (x in [-50, 12], z in [-38, -14]) ---
  { id: 'mc-cafe-1', kind: 'cafetable', x: -16, z: -17, width: 2.5, depth: 2.5, height: 1.05, climbable: true, zone: 'cafeteria' },
  { id: 'mc-cafe-2', kind: 'cafetable', x: -6, z: -17, width: 2.5, depth: 2.5, height: 1.05, climbable: true, zone: 'cafeteria' },
  { id: 'mc-net-p1', kind: 'net', x: 2, z: -30, width: 1.0, depth: 9.0, height: 1.15, zone: 'park' },
  { id: 'mc-bench-p1', kind: 'bench', x: -28, z: -33, width: 4.5, depth: 1.4, height: 0.9, climbable: true, zone: 'park' },
  { id: 'mc-mound-p1', kind: 'platform', x: -24, z: -26, width: 4.8, depth: 4.8, height: 0.65, climbable: true, zone: 'park' },

  // --- 6. 中央：噴水プラザ＆2F連絡スカイブリッジ (x in [-15, 17], z in [-12, 18]) ---
  { id: 'mc-center-plat', kind: 'platform', x: 0, z: 2, width: 5.6, depth: 5.6, height: 0.85, climbable: true, zone: 'courtyard' },
  { id: 'mc-plaza-2f', kind: 'upper_floor', x: 7.5, z: -6, width: 9, depth: 9, height: 3.4, baseY: 3.1, climbable: true, zone: 'courtyard_2f' },
  { id: 'mc-plaza-stairs', kind: 'stairs', x: 7.5, z: 2, width: 4.2, depth: 7.0, height: 3.4, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'courtyard_2f' },
  { id: 'mc-west-skybridge', kind: 'upper_floor', x: -11.5, z: 8.0, width: 21, depth: 4.4, height: 3.4, baseY: 3.1, climbable: true, zone: 'courtyard_2f' },
  { id: 'mc-center-skybridge', kind: 'upper_floor', x: 12.5, z: 8.0, width: 27, depth: 4.4, height: 3.4, baseY: 3.1, climbable: true, zone: 'courtyard_2f' },
  { id: 'mc-wall-n', kind: 'wall', x: -4, z: -8, width: 4.8, depth: 1.2, height: 1.45, zone: 'courtyard' },
  { id: 'mc-wall-s', kind: 'wall', x: 0, z: 14, width: 5.0, depth: 1.2, height: 1.45, zone: 'courtyard' },
  { id: 'mc-jump-w', kind: 'jump_pad', x: -19.5, z: 1.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 18.0, zone: 'courtyard' },
  { id: 'mc-jump-c', kind: 'jump_pad', x: 11.5, z: -13.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 18.0, zone: 'courtyard' },
  { id: 'mc-jump-e', kind: 'jump_pad', x: 22.0, z: 20.0, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 18.0, zone: 'main_hall' },
  { id: 'mc-jump-g', kind: 'jump_pad', x: 25.0, z: -24.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 18.0, zone: 'gym' },
];

const SCIENCE_ROOFTOP_OBSTACLES: ArenaObstacle[] = [
  // Central 2F Sky Observatory Deck + Dual Stairs
  { id: 'sr-deck-2f', kind: 'upper_floor', x: 0, z: 0, width: 14, depth: 12, height: 3.2, baseY: 2.9, climbable: true, zone: 'rooftop_2f' },
  { id: 'sr-stairs-w', kind: 'stairs', x: -10, z: 0, width: 6, depth: 3.4, height: 3.2, baseY: 0, slopeDir: 'px', climbable: true, zone: 'rooftop_2f' },
  { id: 'sr-stairs-e', kind: 'stairs', x: 10, z: 0, width: 6, depth: 3.4, height: 3.2, baseY: 0, slopeDir: 'nx', climbable: true, zone: 'rooftop_2f' },
  { id: 'sr-rail-n', kind: 'wall', x: 0, z: -5.7, width: 11.4, depth: 0.45, height: 4.05, baseY: 3.2, zone: 'rooftop_2f' },
  { id: 'sr-rail-s', kind: 'wall', x: 0, z: 5.7, width: 11.4, depth: 0.45, height: 4.05, baseY: 3.2, zone: 'rooftop_2f' },
  { id: 'sr-dome-plat', kind: 'platform', x: 0, z: 0, width: 2.8, depth: 2.8, height: 4.35, baseY: 3.2, climbable: true, zone: 'rooftop_2f' },

  // Tilted Solar Panel Arrays (distinct mid-lane cover & flank sightline breaks)
  { id: 'sr-solar-nw', kind: 'solar_panel', x: -14, z: -12.2, width: 5.4, depth: 2.8, height: 1.55, zone: 'solar' },
  { id: 'sr-solar-sw', kind: 'solar_panel', x: -14, z: 12.2, width: 5.4, depth: 2.8, height: 1.55, zone: 'solar' },
  { id: 'sr-solar-ne', kind: 'solar_panel', x: 14, z: -12.2, width: 5.4, depth: 2.8, height: 1.55, zone: 'solar' },
  { id: 'sr-solar-se', kind: 'solar_panel', x: 14, z: 12.2, width: 5.4, depth: 2.8, height: 1.55, zone: 'solar' },
  { id: 'sr-solar-nc', kind: 'solar_panel', x: 0, z: -13.6, width: 7.4, depth: 2.6, height: 1.48, zone: 'solar' },
  { id: 'sr-solar-sc', kind: 'solar_panel', x: 0, z: 13.6, width: 7.4, depth: 2.6, height: 1.48, zone: 'solar' },

  // Climbable Rooftop HVAC / Cooling Penthouse Units (1.45m high ground)
  { id: 'sr-vent-nw', kind: 'platform', x: -19.5, z: -8.2, width: 4.0, depth: 4.0, height: 1.45, climbable: true, zone: 'hvac' },
  { id: 'sr-vent-sw', kind: 'platform', x: -19.5, z: 8.2, width: 4.0, depth: 4.0, height: 1.45, climbable: true, zone: 'hvac' },
  { id: 'sr-vent-ne', kind: 'platform', x: 19.5, z: -8.2, width: 4.0, depth: 4.0, height: 1.45, climbable: true, zone: 'hvac' },
  { id: 'sr-vent-se', kind: 'platform', x: 19.5, z: 8.2, width: 4.0, depth: 4.0, height: 1.45, climbable: true, zone: 'hvac' },

  // Low Rooftop Greenhouses & Planter Benches
  { id: 'sr-bench-w', kind: 'bench', x: -8.5, z: -16.8, width: 3.4, depth: 1.5, height: 0.78, climbable: true, zone: 'planter' },
  { id: 'sr-bench-e', kind: 'bench', x: 8.5, z: 16.8, width: 3.4, depth: 1.5, height: 0.78, climbable: true, zone: 'planter' },
  { id: 'sr-pillar-nw', kind: 'pillar', x: -6.2, z: -7.6, width: 1.4, depth: 1.4, height: 2.6, zone: 'support' },
  { id: 'sr-pillar-se', kind: 'pillar', x: 6.2, z: 7.6, width: 1.4, depth: 1.4, height: 2.6, zone: 'support' },
  { id: 'sr-wall-wc', kind: 'wall', x: -16.5, z: 0, width: 1.1, depth: 4.4, height: 1.35, zone: 'cover' },
  { id: 'sr-wall-ec', kind: 'wall', x: 16.5, z: 0, width: 1.1, depth: 4.4, height: 1.35, zone: 'cover' },
  { id: 'sr-jump-nw', kind: 'jump_pad', x: -10.5, z: -8.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'rooftop' },
  { id: 'sr-jump-se', kind: 'jump_pad', x: 10.5, z: 8.5, width: 2.6, depth: 2.6, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'rooftop' },
];

const LIBRARY_ATRIUM_OBSTACLES: ArenaObstacle[] = [
  // Enclosed Atrium Hall Perimeter Walls
  { id: 'lib-outer-n', kind: 'building_wall', x: 0, z: -20.4, width: 58, depth: 1.2, height: 5.4, zone: 'perimeter' },
  { id: 'lib-outer-s', kind: 'building_wall', x: 0, z: 20.4, width: 58, depth: 1.2, height: 5.4, zone: 'perimeter' },
  { id: 'lib-outer-w', kind: 'building_wall', x: -28.4, z: 0, width: 1.2, depth: 40, height: 5.4, zone: 'perimeter' },
  { id: 'lib-outer-e', kind: 'building_wall', x: 28.4, z: 0, width: 1.2, depth: 40, height: 5.4, zone: 'perimeter' },

  // 2F Reading Mezzanines & Center Skybridge
  { id: 'lib-mez-w', kind: 'upper_floor', x: -13, z: 0, width: 8, depth: 26, height: 3.1, baseY: 2.8, climbable: true, zone: 'mezzanine_2f' },
  { id: 'lib-mez-e', kind: 'upper_floor', x: 13, z: 0, width: 8, depth: 26, height: 3.1, baseY: 2.8, climbable: true, zone: 'mezzanine_2f' },
  { id: 'lib-bridge-c', kind: 'upper_floor', x: 0, z: 0, width: 18, depth: 6.4, height: 3.1, baseY: 2.8, climbable: true, zone: 'skybridge_2f' },

  // 4 Staircases leading up to West & East 2F Mezzanines
  { id: 'lib-stairs-nw', kind: 'stairs', x: -13, z: -15.5, width: 3.6, depth: 5.0, height: 3.1, baseY: 0, slopeDir: 'pz', climbable: true, zone: 'stairs' },
  { id: 'lib-stairs-sw', kind: 'stairs', x: -13, z: 15.5, width: 3.6, depth: 5.0, height: 3.1, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'stairs' },
  { id: 'lib-stairs-ne', kind: 'stairs', x: 13, z: -15.5, width: 3.6, depth: 5.0, height: 3.1, baseY: 0, slopeDir: 'pz', climbable: true, zone: 'stairs' },
  { id: 'lib-stairs-se', kind: 'stairs', x: 13, z: 15.5, width: 3.6, depth: 5.0, height: 3.1, baseY: 0, slopeDir: 'nz', climbable: true, zone: 'stairs' },

  // 2F Skybridge Glass Safety Railings
  { id: 'lib-rail-cn', kind: 'wall', x: 0, z: -2.95, width: 16.4, depth: 0.35, height: 4.0, baseY: 3.1, zone: 'skybridge_2f' },
  { id: 'lib-rail-cs', kind: 'wall', x: 0, z: 2.95, width: 16.4, depth: 0.35, height: 4.0, baseY: 3.1, zone: 'skybridge_2f' },

  // 1F Tall Bookshelf Stacks & Climbable Low Bookcases
  { id: 'lib-shelf-nc', kind: 'bookshelf', x: 0, z: -9.8, width: 6.8, depth: 1.4, height: 2.1, zone: 'stacks' },
  { id: 'lib-shelf-sc', kind: 'bookshelf', x: 0, z: 9.8, width: 6.8, depth: 1.4, height: 2.1, zone: 'stacks' },
  { id: 'lib-shelf-nw', kind: 'bookshelf', x: -5.4, z: -14.2, width: 1.4, depth: 4.8, height: 1.25, climbable: true, zone: 'stacks' },
  { id: 'lib-shelf-se', kind: 'bookshelf', x: 5.4, z: 14.2, width: 1.4, depth: 4.8, height: 1.25, climbable: true, zone: 'stacks' },
  { id: 'lib-shelf-w', kind: 'bookshelf', x: -20.5, z: -9.5, width: 1.5, depth: 5.6, height: 2.1, zone: 'stacks' },
  { id: 'lib-shelf-e', kind: 'bookshelf', x: 20.5, z: 9.5, width: 1.5, depth: 5.6, height: 2.1, zone: 'stacks' },
  { id: 'lib-shelf-sw2', kind: 'bookshelf', x: -20.5, z: 9.5, width: 1.5, depth: 5.2, height: 1.25, climbable: true, zone: 'stacks' },
  { id: 'lib-shelf-ne2', kind: 'bookshelf', x: 20.5, z: -9.5, width: 1.5, depth: 5.2, height: 1.25, climbable: true, zone: 'stacks' },

  // Study Desks underneath Mezzanines & Central Reading Island
  { id: 'lib-desk-w', kind: 'desk', x: -13, z: -6.2, width: 3.0, depth: 1.7, height: 0.95, climbable: true, zone: 'reading' },
  { id: 'lib-desk-e', kind: 'desk', x: 13, z: 6.2, width: 3.0, depth: 1.7, height: 0.95, climbable: true, zone: 'reading' },
  { id: 'lib-plat-c', kind: 'platform', x: 0, z: 0, width: 3.6, depth: 3.6, height: 0.8, climbable: true, zone: 'atrium' },
  { id: 'lib-jump-nw', kind: 'jump_pad', x: -6.5, z: -5.5, width: 2.5, depth: 2.5, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'atrium' },
  { id: 'lib-jump-se', kind: 'jump_pad', x: 6.5, z: 5.5, width: 2.5, depth: 2.5, height: 0.28, climbable: true, jumpVelocity: 17.5, zone: 'atrium' },
];

export const STAGES: Record<StageId, StageSpec> = {
  chuo_courtyard: {
    id: 'chuo_courtyard',
    name: 'アトリエ中庭＆テラス',
    subtitle: '2階テラス＆噴水広場立体戦',
    description: '西側アトリエ2Fテラスと東側カフェテラス・噴水広場を行き来できる立体中庭マップ',
    width: 64,
    depth: 48,
    gridCols: 128,
    gridRows: 96,
    upperFloorY: 3.2,
    theme: 'courtyard',
    orangeSpawns: [
      { x: -26, z: -4.2, yaw: -Math.PI / 2 },
      { x: -26, z: 4.2, yaw: -Math.PI / 2 },
      { x: -22.5, z: -1.8, yaw: -Math.PI / 2 },
      { x: -22.5, z: 1.8, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 26, z: -4.2, yaw: Math.PI / 2 },
      { x: 26, z: 4.2, yaw: Math.PI / 2 },
      { x: 22.5, z: -1.8, yaw: Math.PI / 2 },
      { x: 22.5, z: 1.8, yaw: Math.PI / 2 },
    ],
    obstacles: CHUO_COURTYARD_OBSTACLES,
  },
  school_buildings: {
    id: 'school_buildings',
    name: '本館校舎＆スカイブリッジ',
    subtitle: '外周壁あり・1F/2F連絡ブリッジ戦',
    description: '教室・廊下・渡り廊下を囲む壁と4基の階段で1Fと2Fを駆け巡る屋内立体バトル！',
    width: 68,
    depth: 52,
    gridCols: 136,
    gridRows: 104,
    upperFloorY: 3.2,
    theme: 'indoor',
    orangeSpawns: [
      { x: -28.5, z: -2.4, yaw: -Math.PI / 2 },
      { x: -28.5, z: 2.4, yaw: -Math.PI / 2 },
      { x: -25.2, z: -4.2, yaw: -Math.PI / 2 },
      { x: -25.2, z: 4.2, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 28.5, z: -2.4, yaw: Math.PI / 2 },
      { x: 28.5, z: 2.4, yaw: Math.PI / 2 },
      { x: 25.2, z: -4.2, yaw: Math.PI / 2 },
      { x: 25.2, z: 4.2, yaw: Math.PI / 2 },
    ],
    obstacles: SCHOOL_BUILDINGS_OBSTACLES,
  },
  gym_hall: {
    id: 'gym_hall',
    name: 'アリーナ体育館＆ステージ',
    subtitle: '2F観客ギャラリー＆中央ステージ',
    description: '室内壁に囲まれたアリーナ！南北2Fギャラリーと中央ステージを制圧して勝利を掴もう',
    width: 64,
    depth: 48,
    gridCols: 128,
    gridRows: 96,
    upperFloorY: 3.0,
    theme: 'gym',
    orangeSpawns: [
      { x: -26, z: -7.5, yaw: -Math.PI / 2 },
      { x: -26, z: 7.5, yaw: -Math.PI / 2 },
      { x: -21.5, z: -5.0, yaw: -Math.PI / 2 },
      { x: -21.5, z: 5.0, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 26, z: -7.5, yaw: Math.PI / 2 },
      { x: 26, z: 7.5, yaw: Math.PI / 2 },
      { x: 21.5, z: -5.0, yaw: Math.PI / 2 },
      { x: 21.5, z: 5.0, yaw: Math.PI / 2 },
    ],
    obstacles: GYM_HALL_OBSTACLES,
  },
  campus_grounds: {
    id: 'campus_grounds',
    name: 'スポーツパーク＆コート',
    subtitle: '開放的フィールド＋クラブ棟2F',
    description: 'ツインコートと芝生広場を中心に、2つのクラブ棟2Fデッキからも狙い撃てる広大ステージ',
    width: 68,
    depth: 50,
    gridCols: 136,
    gridRows: 100,
    upperFloorY: 2.8,
    theme: 'grounds',
    orangeSpawns: [
      { x: -29, z: -4.5, yaw: -Math.PI / 2 },
      { x: -29, z: 4.5, yaw: -Math.PI / 2 },
      { x: -25.5, z: -2.0, yaw: -Math.PI / 2 },
      { x: -25.5, z: 2.0, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 29, z: -4.5, yaw: Math.PI / 2 },
      { x: 29, z: 4.5, yaw: Math.PI / 2 },
      { x: 25.5, z: -2.0, yaw: Math.PI / 2 },
      { x: 25.5, z: 2.0, yaw: Math.PI / 2 },
    ],
    obstacles: CAMPUS_GROUNDS_OBSTACLES,
  },
  mega_campus: {
    id: 'mega_campus',
    name: 'あおば学園オールキャンパス',
    subtitle: '全校舎1F/2F＋中庭＋体育館＋パーク統合',
    description: 'オリジナル学園マップ統合版！アトリエ・ライブラリー・本館・アリーナ体育館・スポーツパークが立体通路で接続！',
    width: 108,
    depth: 80,
    gridCols: 162,
    gridRows: 120,
    upperFloorY: 3.4,
    theme: 'mega',
    orangeSpawns: [
      { x: -45, z: 12, yaw: -Math.PI / 2 },
      { x: -45, z: -1, yaw: -Math.PI / 2 },
      { x: -42, z: 8, yaw: -Math.PI / 2 },
      { x: -42, z: -4, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 45, z: 18, yaw: Math.PI / 2 },
      { x: 45, z: -2, yaw: Math.PI / 2 },
      { x: 41, z: 14, yaw: Math.PI / 2 },
      { x: 41, z: -6, yaw: Math.PI / 2 },
    ],
    obstacles: MEGA_CAMPUS_OBSTACLES,
  },
  science_rooftop: {
    id: 'science_rooftop',
    name: '科学棟屋上・ソーラーラボ',
    subtitle: '展望デッキ＆ソーラー高低差',
    description: '高層の屋上に並ぶ傾斜ソーラーパネルと空調設備、中央の2F天体展望デッキと両側階段が織りなす開放的高低差バトル！',
    width: 56,
    depth: 42,
    gridCols: 84,
    gridRows: 63,
    upperFloorY: 3.2,
    theme: 'rooftop',
    orangeSpawns: [
      { x: -24, z: -4.2, yaw: -Math.PI / 2 },
      { x: -24, z: 4.2, yaw: -Math.PI / 2 },
      { x: -21, z: -1.8, yaw: -Math.PI / 2 },
      { x: -21, z: 1.8, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 24, z: -4.2, yaw: Math.PI / 2 },
      { x: 24, z: 4.2, yaw: Math.PI / 2 },
      { x: 21, z: -1.8, yaw: Math.PI / 2 },
      { x: 21, z: 1.8, yaw: Math.PI / 2 },
    ],
    obstacles: SCIENCE_ROOFTOP_OBSTACLES,
  },
  library_atrium: {
    id: 'library_atrium',
    name: 'メディア図書館＆吹き抜け回廊',
    subtitle: '本棚迷路＆2Fスカイブリッジ',
    description: '1Fに立ち並ぶ書架迷路と、東西2Fメザニンを結ぶ中央スカイブリッジ＋4基の階段で上下の攻防を楽しめるインドアステージ。',
    width: 58,
    depth: 42,
    gridCols: 87,
    gridRows: 63,
    upperFloorY: 3.1,
    theme: 'library',
    orangeSpawns: [
      { x: -24.5, z: -4.2, yaw: -Math.PI / 2 },
      { x: -24.5, z: 4.2, yaw: -Math.PI / 2 },
      { x: -22, z: -1.8, yaw: -Math.PI / 2 },
      { x: -22, z: 1.8, yaw: -Math.PI / 2 },
    ],
    cyanSpawns: [
      { x: 24.5, z: -4.2, yaw: Math.PI / 2 },
      { x: 24.5, z: 4.2, yaw: Math.PI / 2 },
      { x: 22, z: -1.8, yaw: Math.PI / 2 },
      { x: 22, z: 1.8, yaw: Math.PI / 2 },
    ],
    obstacles: LIBRARY_ATRIUM_OBSTACLES,
  },
};

export const STAGE_LIST: StageSpec[] = [
  STAGES.chuo_courtyard,
  STAGES.school_buildings,
  STAGES.gym_hall,
  STAGES.campus_grounds,
  STAGES.science_rooftop,
  STAGES.library_atrium,
  STAGES.mega_campus,
];

export function getStageSpec(id: StageId): StageSpec {
  return STAGES[id] ?? STAGES.chuo_courtyard;
}

export const WAITING_CLASSROOM_PRACTICE_X = 2.0;

export const WAITING_CLASSROOM_STAGE: StageSpec = {
  id: 'chuo_courtyard',
  name: '待機教室＆試し撃ちスペース',
  subtitle: 'チャット交流＆武器練習ルーム',
  description: '左側はチャット専用教室（武器禁止）、右側は試し撃ち練習スペース（撃破なし）',
  width: 36,
  depth: 22,
  gridCols: 72,
  gridRows: 44,
  theme: 'indoor',
  orangeSpawns: [
    { x: -11, z: -2.5, yaw: -Math.PI / 2 },
    { x: -11, z: 2.5, yaw: -Math.PI / 2 },
    { x: -9, z: -1.5, yaw: -Math.PI / 2 },
    { x: -9, z: 1.5, yaw: -Math.PI / 2 },
  ],
  cyanSpawns: [
    { x: -6, z: -2.5, yaw: -Math.PI / 2 },
    { x: -6, z: 2.5, yaw: -Math.PI / 2 },
    { x: -4.2, z: -1.5, yaw: -Math.PI / 2 },
    { x: -4.2, z: 1.5, yaw: -Math.PI / 2 },
  ],
  obstacles: [
    // Enclosed Classroom Perimeter Walls
    { id: 'wr-wall-n', kind: 'building_wall', x: 0, z: -10.5, width: 35, depth: 1.0, height: 4.5, zone: 'perimeter' },
    { id: 'wr-wall-s', kind: 'building_wall', x: 0, z: 10.5, width: 35, depth: 1.0, height: 4.5, zone: 'perimeter' },
    { id: 'wr-wall-w', kind: 'building_wall', x: -17.5, z: 0, width: 1.0, depth: 20, height: 4.5, zone: 'perimeter' },
    { id: 'wr-wall-e', kind: 'building_wall', x: 17.5, z: 0, width: 1.0, depth: 20, height: 4.5, zone: 'perimeter' },

    // West Classroom zone (x < 2.0): Blackboard, Teacher & Student Desks, Lockers
    { id: 'wr-bb', kind: 'blackboard', x: -16.2, z: 0, width: 0.7, depth: 5.5, height: 2.3, zone: 'classroom' },
    { id: 'wr-teacher', kind: 'desk', x: -13.2, z: 0, width: 1.8, depth: 3.4, height: 1.0, climbable: true, zone: 'classroom' },
    { id: 'wr-desk-nw', kind: 'desk', x: -8.5, z: -5.2, width: 2.6, depth: 1.6, height: 0.95, climbable: true, zone: 'classroom' },
    { id: 'wr-desk-sw', kind: 'desk', x: -8.5, z: 5.2, width: 2.6, depth: 1.6, height: 0.95, climbable: true, zone: 'classroom' },
    { id: 'wr-desk-ne', kind: 'desk', x: -3.2, z: -5.2, width: 2.6, depth: 1.6, height: 0.95, climbable: true, zone: 'classroom' },
    { id: 'wr-desk-se', kind: 'desk', x: -3.2, z: 5.2, width: 2.6, depth: 1.6, height: 0.95, climbable: true, zone: 'classroom' },
    { id: 'wr-lock-n', kind: 'locker', x: -9.0, z: -9.2, width: 6.5, depth: 1.1, height: 1.8, zone: 'classroom' },
    { id: 'wr-lock-s', kind: 'locker', x: -9.0, z: 9.2, width: 6.5, depth: 1.1, height: 1.8, zone: 'classroom' },

    // Dividing doorway wall between Classroom (West) and Practice Zone (East), open center z in [-3.8, 3.8]
    { id: 'wr-div-n', kind: 'building_wall', x: 2.0, z: -7.0, width: 1.0, depth: 6.0, height: 3.8, zone: 'divider' },
    { id: 'wr-div-s', kind: 'building_wall', x: 2.0, z: 7.0, width: 1.0, depth: 6.0, height: 3.8, zone: 'divider' },

    // East Adjacent Weapon Practice Zone (x >= 2.0)
    { id: 'wr-prac-plat', kind: 'platform', x: 9.5, z: 0, width: 3.8, depth: 3.8, height: 0.75, climbable: true, zone: 'practice' },
    { id: 'wr-prac-tobi', kind: 'tobibako', x: 13.8, z: -5.2, width: 2.4, depth: 1.8, height: 1.3, climbable: true, zone: 'practice' },
    { id: 'wr-prac-easel', kind: 'easel', x: 14.5, z: 5.2, width: 1.6, depth: 1.6, height: 1.95, zone: 'practice' },
    { id: 'wr-prac-wall', kind: 'wall', x: 6.2, z: -4.8, width: 1.1, depth: 3.4, height: 1.35, zone: 'practice' },
    { id: 'wr-prac-jump', kind: 'jump_pad', x: 13.8, z: 0, width: 2.2, depth: 2.2, height: 0.28, climbable: true, jumpVelocity: 16.5, zone: 'practice' },
  ],
};

import type {
  GearId,
  GearSpec,
  SpecialWeaponId,
  SpecialWeaponSpec,
  WeaponId,
  WeaponSpec,
} from './types';

export const WEAPON_SPECS: Record<WeaponId, WeaponSpec> = {
  pen_shooter: {
    id: 'pen_shooter',
    name: 'シャーペンシューター',
    motif: '製図用シャープペン',
    tagline: '高連射＆高精度のオールラウンダー',
    inkCost: 2.5,
    cooldownSec: 0.1,
    pellets: 1,
    spread: 0.045,
    speed: 26,
    gravity: 13.5,
    paintRadius: 2.15,
    damage: 23,
    lifeSec: 1.3,
    moveSpeedMult: 1.0,
    weaponAction: {
      name: 'バーストステップ',
      cooldownSec: 3.2,
      inkCost: 14,
      desc: 'サイドステップと同時に高精度3点バースト弾を発射！',
    },
    stats: { paint: 4, range: 3, mobility: 4 },
  },
  marker_roller: {
    id: 'marker_roller',
    name: '太字マーカーローラー',
    motif: '蛍光太字ペイントマーカー',
    tagline: '移動しながら幅広塗り＆扇形スプラッシュ！',
    inkCost: 6.8,
    cooldownSec: 0.32,
    pellets: 5,
    spread: 0.4,
    speed: 17.5,
    gravity: 18.5,
    paintRadius: 2.45,
    damage: 18,
    lifeSec: 0.9,
    moveSpeedMult: 0.96,
    rollerTrailRadius: 2.55,
    weaponAction: {
      name: 'ローラー突進',
      cooldownSec: 3.8,
      inkCost: 18,
      desc: '前方へ一気に突進しながら極太ラインを塗る！（空中ショットはタテ振り）',
    },
    stats: { paint: 5, range: 2, mobility: 3 },
  },
  paint_charger: {
    id: 'paint_charger',
    name: 'えのぐチューブチャージャー',
    motif: '美術室の絵の具チューブ砲',
    tagline: '超長射程＆一撃高威力のストレート砲！',
    inkCost: 11.2,
    cooldownSec: 0.42,
    pellets: 1,
    spread: 0.008,
    speed: 45,
    gravity: 4.5,
    paintRadius: 2.35,
    damage: 72,
    lifeSec: 1.15,
    moveSpeedMult: 0.94,
    weaponAction: {
      name: 'フルチャージ弾',
      cooldownSec: 4.0,
      inkCost: 22,
      desc: 'レーザー照準に沿って超高速・高威力の貫通ライン弾を撃つ！',
    },
    stats: { paint: 3, range: 5, mobility: 2 },
  },
  glue_slosher: {
    id: 'glue_slosher',
    name: 'のりバケツスロッシャー',
    motif: '工作用でんぷんのりバケツ',
    tagline: '山なり軌道で遮蔽物の向こうも丸ごと塗る！',
    inkCost: 8.2,
    cooldownSec: 0.36,
    pellets: 3,
    spread: 0.18,
    speed: 18,
    gravity: 20.5,
    paintRadius: 2.85,
    damage: 27,
    lifeSec: 1.35,
    moveSpeedMult: 0.96,
    weaponAction: {
      name: 'ワイドスロッシュ',
      cooldownSec: 3.5,
      inkCost: 20,
      desc: '扇状に広がる5連バケツ弾で高台や広場を一気に染め上げる！',
    },
    stats: { paint: 5, range: 3, mobility: 3 },
  },
  stamp_dualies: {
    id: 'stamp_dualies',
    name: 'スタンプマニューバー',
    motif: '先生のはんこ＆スタンプ二丁',
    tagline: '軽快な二丁連射＆高い機動力（近距離向け）',
    inkCost: 2.6,
    cooldownSec: 0.108,
    pellets: 2,
    spread: 0.15,
    speed: 20.5,
    gravity: 16.5,
    paintRadius: 1.65,
    damage: 11.5,
    lifeSec: 0.85,
    moveSpeedMult: 1.07,
    weaponAction: {
      name: 'スライド回避',
      cooldownSec: 2.2,
      inkCost: 10,
      desc: '高速スライド回避！直後の1.1秒間はブレゼロの高精度構え撃ち！',
    },
    stats: { paint: 3, range: 2, mobility: 5 },
  },
};

export const WEAPON_LIST: WeaponSpec[] = [
  WEAPON_SPECS.pen_shooter,
  WEAPON_SPECS.marker_roller,
  WEAPON_SPECS.paint_charger,
  WEAPON_SPECS.glue_slosher,
  WEAPON_SPECS.stamp_dualies,
];

export function getWeaponSpec(id: WeaponId): WeaponSpec {
  return WEAPON_SPECS[id] ?? WEAPON_SPECS.pen_shooter;
}

export const DEFAULT_SPECIAL_WEAPON: SpecialWeaponId = 'ink_nova';
export const DEFAULT_GEAR_ID: GearId = 'turbo_sneakers';

export const SPECIAL_SPECS: Record<SpecialWeaponId, SpecialWeaponSpec> = {
  ink_nova: {
    id: 'ink_nova',
    name: 'メガ・インクノヴァ',
    shortName: 'インクノヴァ',
    tagline: '超広範囲(半径7.5m)のインク大爆発で周囲を一気に塗り替える！',
    durationSec: 1.4,
    accentHex: '#ff5a1f',
    burstRadius: 7.5,
    maxDamage: 75,
  },
  dash_armor: {
    id: 'dash_armor',
    name: 'ダッシュインクアーマー',
    shortName: 'ダッシュアーマー',
    tagline: '高速ダッシュ(1.42倍)＋足元オート塗り＋60アーマーを展開！',
    durationSec: 6.0,
    accentHex: '#00b4d8',
    speedMult: 1.42,
    armorHp: 60,
    trailRadius: 2.05,
  },
  triple_splash: {
    id: 'triple_splash',
    name: 'トリプルスプラッシュ砲',
    shortName: '3連スプラッシュ',
    tagline: '前方へ3連の大型インク砲弾を発射し、2Fや遮蔽越しもまとめて塗る！',
    durationSec: 2.6,
    accentHex: '#ffb703',
    blastRadius: 4.3,
    blastDamage: 55,
  },
};

export const SPECIAL_LIST: SpecialWeaponSpec[] = [
  SPECIAL_SPECS.ink_nova,
  SPECIAL_SPECS.dash_armor,
  SPECIAL_SPECS.triple_splash,
];

export function getSpecialSpec(id?: SpecialWeaponId): SpecialWeaponSpec {
  return (id && SPECIAL_SPECS[id]) || SPECIAL_SPECS[DEFAULT_SPECIAL_WEAPON];
}

export const GEAR_SPECS: Record<GearId, GearSpec> = {
  turbo_sneakers: {
    id: 'turbo_sneakers',
    name: 'ターボスパイク',
    shortName: '移動速度+14%',
    tagline: 'ダッシュ速度 +14% ＆ ジャンプ力 +8% の機動重視シューズ',
    accentHex: '#06d6a0',
    speedMult: 1.14,
    jumpMult: 1.08,
  },
  ink_tank_pro: {
    id: 'ink_tank_pro',
    name: '大容量タンク',
    shortName: '容量125/回復UP',
    tagline: '最大インク容量 125 ＆ インク回復速度 +25%',
    accentHex: '#00b4d8',
    maxInk: 125,
    regenMult: 1.25,
  },
  cushion_guard: {
    id: 'cushion_guard',
    name: 'タフネスガード',
    shortName: '防御UP/足元軽減',
    tagline: '被ダメージ -20% ＆ 敵インクでの減速・スリップダメージを軽減',
    accentHex: '#8338ec',
    damageTakenMult: 0.8,
    enemyInkSpeedMult: 0.78,
    enemyInkDpsMult: 0.55,
  },
  bomber_pouch: {
    id: 'bomber_pouch',
    name: 'ボム&SPポーチ',
    shortName: 'ボム節約/SP+25%',
    tagline: 'ボム消費インク 42→30 ＆ スペシャルゲージ増加 +25%',
    accentHex: '#ff5a1f',
    bombInkCost: 30,
    specialChargeMult: 1.25,
  },
};

export const GEAR_LIST: GearSpec[] = [
  GEAR_SPECS.turbo_sneakers,
  GEAR_SPECS.ink_tank_pro,
  GEAR_SPECS.cushion_guard,
  GEAR_SPECS.bomber_pouch,
];

export function getGearSpec(id?: GearId): GearSpec {
  return (id && GEAR_SPECS[id]) || GEAR_SPECS[DEFAULT_GEAR_ID];
}

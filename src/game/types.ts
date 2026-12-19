export type TeamId = 'orange' | 'cyan';

export interface TeamColorStyle {
  hex: string;
  lightHex: string;
  num: number;
  dark: string;
  tintRgba: string;
  label: string;
  shortLabel: string;
}

export interface TeamPalette {
  id: string;
  name: string;
  orange: TeamColorStyle;
  cyan: TeamColorStyle;
}

export type AvatarHairStyle = 'cap' | 'spiky' | 'bob' | 'ponytail' | 'beanie';

export type AvatarEyewear = 'visor' | 'glasses' | 'goggles' | 'none';

export type AvatarSkinToneId = 'fair' | 'peach' | 'tan' | 'amber' | 'deep';

export type AvatarOutfitColorId =
  | 'navy'
  | 'blazer_red'
  | 'mint_hoodie'
  | 'sunny_yellow'
  | 'lavender'
  | 'charcoal';

export type InkStyleId = 'classic' | 'glitter' | 'neon' | 'bubble' | 'metallic';

export interface AvatarCustomization {
  hairStyle: AvatarHairStyle;
  eyewear: AvatarEyewear;
  skinTone: AvatarSkinToneId;
  outfitColor: AvatarOutfitColorId;
  inkStyle: InkStyleId;
}

export type GamePhase =
  | 'title'
  | 'weapon_select'
  | 'waiting_room'
  | 'host_setup'
  | 'playing'
  | 'paused'
  | 'gameover'
  | 'replay';

export type BgmTrackId = 'title' | 'lobby' | 'battle' | 'climax' | 'victory' | 'defeat';

export type ReplaySpeed = 0.5 | 1 | 1.5 | 2;

export type ReplayCameraMode = 'follow' | 'pov' | 'overhead' | 'orbit';

export type ReplaySfxKind =
  | 'shot'
  | 'splat'
  | 'submerge_in'
  | 'submerge_out'
  | 'hit'
  | 'ko'
  | 'jump'
  | 'jump_pad'
  | 'bomb_throw'
  | 'bomb_explode'
  | 'special'
  | 'nice'
  | 'ping'
  | 'match_start'
  | 'match_end';

export type LobbyStage = 'weapon_select' | 'waiting_room' | 'host_setup';

export type RoomMode = 'solo' | 'quickplay' | 'private';

export type CpuPersona = 'flanker' | 'defender' | 'skirmisher';

export type CpuLevel = 'easy' | 'normal' | 'hard';

export type CpuTacticMode =
  | 'paint_flank'
  | 'support_ally'
  | 'push_center'
  | 'contest_zone'
  | 'retreat_ink';

export interface CpuAiOrder {
  id: string;
  mode: CpuTacticMode;
  targetX: number;
  targetZ: number;
  prefer2F: boolean;
  reason: string;
}

export type InputBinding = 'MouseLeft' | 'MouseRight' | string;

export interface GraphicsProfile {
  simpleRendering: boolean;
  disablePlayerAnimation: boolean;
  pixelRatioCap: number;
  shadowsEnabled: boolean;
  turfScale: number;
}

export interface ControlSettings {
  shoot: InputBinding;
  shootAlt: InputBinding | null;
  submerge: InputBinding;
  submergeAlt: InputBinding | null;
  jump: InputBinding;
  bomb: InputBinding;
  special: InputBinding;
  weaponAction: InputBinding;
  nice: InputBinding;
  mouseSensitivity: number;
  simpleRendering: boolean;
  disablePlayerAnimation: boolean;
}

export type StageId =
  | 'chuo_courtyard'
  | 'school_buildings'
  | 'gym_hall'
  | 'campus_grounds'
  | 'science_rooftop'
  | 'library_atrium'
  | 'mega_campus';

export type WeaponId =
  | 'pen_shooter'
  | 'marker_roller'
  | 'paint_charger'
  | 'glue_slosher'
  | 'stamp_dualies';

export type SpecialWeaponId = 'ink_nova' | 'dash_armor' | 'triple_splash';

export type GearId = 'turbo_sneakers' | 'ink_tank_pro' | 'cushion_guard' | 'bomber_pouch';

export interface SpecialWeaponSpec {
  id: SpecialWeaponId;
  name: string;
  shortName: string;
  tagline: string;
  durationSec: number;
  accentHex: string;
  burstRadius?: number;
  maxDamage?: number;
  speedMult?: number;
  armorHp?: number;
  trailRadius?: number;
  blastRadius?: number;
  blastDamage?: number;
}

export interface GearSpec {
  id: GearId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  speedMult?: number;
  jumpMult?: number;
  maxInk?: number;
  regenMult?: number;
  damageTakenMult?: number;
  enemyInkSpeedMult?: number;
  enemyInkDpsMult?: number;
  bombInkCost?: number;
  specialChargeMult?: number;
}

export interface WeaponActionSpec {
  name: string;
  cooldownSec: number;
  inkCost: number;
  desc: string;
}

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  motif: string;
  tagline: string;
  inkCost: number;
  cooldownSec: number;
  pellets: number;
  spread: number;
  speed: number;
  gravity: number;
  paintRadius: number;
  damage: number;
  lifeSec: number;
  moveSpeedMult: number;
  rollerTrailRadius?: number;
  weaponAction: WeaponActionSpec;
  stats: {
    paint: number; // 1..5
    range: number; // 1..5
    mobility: number; // 1..5
  };
}

export type ObstacleKind =
  | 'desk'
  | 'easel'
  | 'tobibako'
  | 'wall'
  | 'bench'
  | 'pillar'
  | 'blackboard'
  | 'locker'
  | 'goal'
  | 'bleacher'
  | 'cafetable'
  | 'net'
  | 'platform'
  | 'building_wall'
  | 'stairs'
  | 'upper_floor'
  | 'solar_panel'
  | 'bookshelf'
  | 'jump_pad';

export interface ArenaObstacle {
  id: string;
  kind: ObstacleKind;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  baseY?: number;
  slopeDir?: 'px' | 'nx' | 'pz' | 'nz';
  climbable?: boolean;
  jumpVelocity?: number;
  zone?: string;
}

export interface StageSpec {
  id: StageId;
  name: string;
  subtitle: string;
  description: string;
  width: number;
  depth: number;
  gridCols: number;
  gridRows: number;
  upperFloorY?: number;
  theme: 'courtyard' | 'indoor' | 'gym' | 'grounds' | 'rooftop' | 'library' | 'mega';
  orangeSpawns: Array<{ x: number; z: number; yaw: number }>;
  cyanSpawns: Array<{ x: number; z: number; yaw: number }>;
  obstacles: ArenaObstacle[];
}

export interface PlayerState {
  id: string;
  name: string;
  team: TeamId;
  weapon: WeaponId;
  specialWeapon?: SpecialWeaponId;
  gear?: GearId;
  avatar?: AvatarCustomization;
  isCpu: boolean;
  cpuPersona?: CpuPersona;
  aiOrder?: CpuAiOrder;
  aiLastUpdatedAt?: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  grounded: boolean;
  coyoteTimer: number;
  yaw: number;
  pitch: number;
  hp: number;
  maxHp: number;
  armorHp?: number;
  ink: number;
  maxInk: number;
  specialCharge: number; // 0..100
  specialActiveTimer: number;
  activeSpecialKind?: SpecialWeaponId;
  submerging: boolean;
  shooting: boolean;
  alive: boolean;
  respawnTimer: number;
  invulnTimer: number;
  hitFlashTimer: number;
  paintedCells: number;
  splats: number;
  joinedAt: number;
  weaponActionCooldown?: number;
  dodgeActiveTimer?: number;
  dodgeDirX?: number;
  dodgeDirZ?: number;
  wallSubmerged?: boolean;
  wallNormalX?: number;
  wallNormalZ?: number;
  wallObsId?: string;
  wallFace?: WallFaceId;
  submergedInOwnInk?: boolean;
  submergeAnchorX?: number;
  submergeAnchorY?: number;
  submergeAnchorZ?: number;
  submergeAnchorWallId?: string;
  submergeAnchorWallFace?: WallFaceId;
}

export type WallFaceId = 'px' | 'nx' | 'pz' | 'nz';

export interface WallFaceHit {
  obstacle: ArenaObstacle;
  face: WallFaceId;
  normalX: number;
  normalZ: number;
  hitX: number;
  hitY: number;
  hitZ: number;
}

export interface WallInkSplatEvent {
  t: number;
  obstacleId: string;
  face: WallFaceId;
  x: number;
  y: number;
  z: number;
  radius: number;
  team: TeamId;
  inkStyle?: InkStyleId;
}

export interface InkProjectile {
  id: number;
  ownerId: string;
  team: TeamId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  radius: number;
  paintRadius: number;
  damage: number;
  life: number;
  dripDist: number;
  active: boolean;
}

export interface InkBomb {
  id: number;
  ownerId: string;
  team: TeamId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  active: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  team: TeamId | 'system';
  text: string;
  timestamp: number;
}

export interface KillFeedItem {
  id: string;
  attackerName: string;
  attackerTeam: TeamId;
  victimName: string;
  victimTeam: TeamId;
  weaponName: string;
  createdAt: number;
}

export interface MatchConfig {
  stageId: StageId;
  durationSec: number;
  cpuCount: number; // 0..(MAX_ROOM_PLAYERS - humans), manually added
  cpuLevel: CpuLevel;
  mode: RoomMode;
}

export interface RosterMember {
  id: string;
  name: string;
  team: TeamId;
  weapon: WeaponId;
  specialWeapon?: SpecialWeaponId;
  gear?: GearId;
  avatar?: AvatarCustomization;
  ready: boolean;
  isHost: boolean;
  isCpu: boolean;
  joinedAt: number;
}

export interface TurfStats {
  orangeCells: number;
  cyanCells: number;
  neutralCells: number;
  totalPaintable: number;
  orangePct: number;
  cyanPct: number;
}

export interface QuickPingEvent {
  id: string;
  senderId: string;
  senderName: string;
  team: TeamId;
  label: string;
  x: number;
  y: number;
  z: number;
  createdAt: number;
  expiresAt: number;
}

export interface MatchAward {
  playerId: string;
  playerName: string;
  team: TeamId;
  title: string;
  badge: 'mvp' | 'paint' | 'splat' | 'balance';
  detail: string;
}

export type AchievementCategory = 'battles' | 'wins' | 'paint' | 'splats' | 'streak';

export interface AchievementSpec {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  target: number;
  rewardTitle: string;
  icon: 'swords' | 'trophy' | 'paintbrush' | 'crosshair' | 'flame' | 'crown';
}

export interface AchievementProgress {
  spec: AchievementSpec;
  current: number;
  unlocked: boolean;
  progress: number;
}

export interface PlayerTitleOption {
  id: string;
  label: string;
  requirement: string;
  unlocked: boolean;
}

export interface CareerStats {
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  totalPaintedCells: number;
  totalSplats: number;
  bestMatchPainted: number;
  bestMatchSplats: number;
  winStreak: number;
  bestWinStreak: number;
  xp: number;
  equippedTitleId?: string;
}

export interface HudSnapshot {
  phase: GamePhase;
  stageId: StageId;
  stageName: string;
  countdownTimer: number; // > 0 during Team Intro + 3-2-1-GO!
  timeRemaining: number;
  orangePct: number;
  cyanPct: number;
  localName: string;
  localHp: number;
  localMaxHp: number;
  localArmorHp: number;
  localInk: number;
  localMaxInk: number;
  localSpecial: number;
  localSpecialActive: boolean;
  localActiveSpecialKind?: SpecialWeaponId;
  localWeapon: WeaponId;
  localSpecialWeapon: SpecialWeaponId;
  localGear: GearId;
  localSubmerging: boolean;
  localWallSubmerged?: boolean;
  localOnOwnInk: boolean;
  localOnEnemyInk: boolean;
  localAlive: boolean;
  localRespawnTimer: number;
  localTeam: TeamId;
  inkLossAlertSeq?: number;
  teamPalette: TeamPalette;
  localSplats: number;
  localPaintedCells: number;
  waitingInPracticeZone: boolean;
  pointerLocked: boolean;
  winner: TeamId | 'draw' | null;
  weaponActionName: string;
  weaponActionCooldown: number;
  weaponActionCooldownMax: number;
  hitMarkerSeq: number;
  hitMarkerKo: boolean;
  damageDirAngle: number;
  damageDirSeq: number;
  activePings: QuickPingEvent[];
  killFeed: KillFeedItem[];
  scoreboard: Array<{
    id: string;
    name: string;
    team: TeamId;
    weapon: WeaponId;
    isCpu: boolean;
    splats: number;
    paintedCells: number;
  }>;
}

export interface ReplayRosterMember {
  id: string;
  name: string;
  team: TeamId;
  weapon: WeaponId;
  specialWeapon?: SpecialWeaponId;
  gear?: GearId;
  avatar?: AvatarCustomization;
  isCpu: boolean;
}

export interface ReplayPlayerFrame {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  pitch: number;
  hp: number;
  ink: number;
  submerging: boolean;
  shooting: boolean;
  alive: boolean;
  specialActive: boolean;
  dashArmorActive?: boolean;
  wallSubmerged?: boolean;
  wallNormalX?: number;
  wallNormalZ?: number;
}

export interface ReplayFrame {
  t: number;
  timeRemaining: number;
  orangePct: number;
  cyanPct: number;
  players: ReplayPlayerFrame[];
}

export interface ReplaySplatEvent {
  t: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  team: TeamId;
  inkStyle?: InkStyleId;
}

export interface ReplayShotEvent {
  t: number;
  ownerId: string;
  team: TeamId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  paintRadius: number;
  damage: number;
  gravity: number;
  life: number;
}

export interface ReplayBombEvent {
  t: number;
  ownerId: string;
  team: TeamId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface ReplayBurstEvent {
  t: number;
  x: number;
  y: number;
  z: number;
  team: TeamId;
  count: number;
}

export interface ReplayAudioCue {
  t: number;
  kind: ReplaySfxKind;
}

export interface ReplayData {
  id: string;
  recordedAt: number;
  stageId: StageId;
  stageName: string;
  durationSec: number; // actual recorded match duration
  matchConfigDurationSec: number;
  localPlayerId: string;
  teamPalette: TeamPalette;
  winner: TeamId | 'draw';
  orangePct: number;
  cyanPct: number;
  roster: ReplayRosterMember[];
  scoreboard: HudSnapshot['scoreboard'];
  initialCells: Uint8Array;
  initialUpperCells: Uint8Array;
  frames: ReplayFrame[];
  splats: ReplaySplatEvent[];
  wallSplats?: WallInkSplatEvent[];
  shots: ReplayShotEvent[];
  bombs: ReplayBombEvent[];
  bursts: ReplayBurstEvent[];
  audioCues: ReplayAudioCue[];
}

export interface ReplayPlaybackSnapshot {
  playing: boolean;
  currentTime: number;
  duration: number;
  speed: ReplaySpeed;
  cameraMode: ReplayCameraMode;
  targetPlayerId: string;
  timeRemaining: number;
  orangePct: number;
  cyanPct: number;
  bgmEnabled: boolean;
}

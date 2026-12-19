import test from 'node:test';
import assert from 'node:assert/strict';
import { ReplayRecorder } from './replay';
import {
  AVATAR_EYEWEAR_OPTIONS,
  AVATAR_HAIR_OPTIONS,
  AVATAR_INK_STYLE_OPTIONS,
  AVATAR_OUTFIT_OPTIONS,
  AVATAR_SKIN_OPTIONS,
  CPU_LEVEL_SPECS,
  DEFAULT_AVATAR_CUSTOMIZATION,
  DEFAULT_CONTROL_SETTINGS,
  DEFAULT_TEAM_PALETTE,
  KEY_PAINT_CONTROL_PRESET,
  MAX_ROOM_PLAYERS,
  TEAM_COLORS,
  WallInkStore,
  TurfGrid,
  applyActiveTeamPalette,
  applyDamageMitigation,
  applyGraphicsPreset,
  areAllHumansReady,
  assignBalancedTeam,
  buildCpuMembers,
  canDamagePlayersInPhase,
  canFireInWaitingRoom,
  coalescePaintTuple,
  computeDamageDirectionAngle,
  computeMatchAwards,
  decideCpuAction,
  decodeTurfRle,
  determineWinner,
  encodeTurfRle,
  formatInputBindingLabel,
  formatPaintedAreaSqm,
  generateRoomCode,
  getAchievementProgressList,
  getAvatarOptionColors,
  getBombInkCost,
  getGraphicsProfile,
  getInkStyleSpec,
  getPlayerMaxInk,
  getPlayerTitleOptions,
  getRankInfoForXp,
  getSpecialChargeMult,
  getSupportHeightAt,
  detectProjectileWallFace,
  isControlActionHeld,
  isObstacleWallPaintable,
  isPointBlockedByObstacle,
  matchesControlBinding,
  normalizeRoomCode,
  packPlayerTuple,
  parseAvatarCustomization,
  parseCareerStats,
  parseControlSettings,
  parseLoadoutPreferences,
  pickCpuAvatar,
  pickRandomTeamPalette,
  randomizeTeamsForMatch,
  recordMatchCareerStats,
  resolveEquippedPlayerTitle,
  resolveObstacleCollision,
  roundNetFloat,
  selectNextHost,
  selectQuickPlayAction,
  shouldFadeCeilingForView,
  stepPlayerState,
  type CompactPaintTuple,
} from './rules';
import { STAGE_LIST, WAITING_CLASSROOM_STAGE, getStageSpec } from './stages';
import type { PlayerState, RosterMember } from './types';
import {
  DEFAULT_GEAR_ID,
  DEFAULT_SPECIAL_WEAPON,
  GEAR_LIST,
  SPECIAL_LIST,
  WEAPON_LIST,
  getGearSpec,
  getSpecialSpec,
  getWeaponSpec,
} from './weapons';

function makePlayer(overrides: Partial<PlayerState> = {}): PlayerState {
  return {
    id: 'p1',
    name: 'Player 1',
    team: 'orange',
    weapon: 'pen_shooter',
    specialWeapon: DEFAULT_SPECIAL_WEAPON,
    gear: DEFAULT_GEAR_ID,
    isCpu: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    grounded: true,
    coyoteTimer: 0.1,
    yaw: 0,
    pitch: 0,
    hp: 100,
    maxHp: 100,
    armorHp: 0,
    ink: 50,
    maxInk: 100,
    specialCharge: 0,
    specialActiveTimer: 0,
    submerging: false,
    shooting: false,
    alive: true,
    respawnTimer: 0,
    invulnTimer: 0,
    hitFlashTimer: 0,
    paintedCells: 0,
    splats: 0,
    joinedAt: 1,
    ...overrides,
  };
}

test('All 7 campus stages exist with valid spawns, bounds, and TurfGrid sizing', () => {
  assert.equal(STAGE_LIST.length, 7);
  for (const stage of STAGE_LIST) {
    const turf = new TurfGrid(stage);
    turf.reset(stage);
    const stats = turf.getStats();
    assert.ok(stats.totalPaintable > 2000, `${stage.id} should have large paintable area`);
    assert.ok(stats.orangeCells > 0 && stats.cyanCells > 0, `${stage.id} spawns should pre-paint pads`);
  }
  const mega = getStageSpec('mega_campus');
  assert.ok(mega.width >= 100 && mega.depth >= 75);
});

test('All 5 stationery weapons have distinct specs and roller includes trail radius', () => {
  assert.equal(WEAPON_LIST.length, 5);
  const roller = getWeaponSpec('marker_roller');
  const charger = getWeaponSpec('paint_charger');
  const dualies = getWeaponSpec('stamp_dualies');
  assert.ok((roller.rollerTrailRadius ?? 0) > 1.2);
  assert.ok(charger.damage >= 70 && charger.speed > 35);
  assert.ok(dualies.pellets === 2 && dualies.moveSpeedMult > 1.05);
});

test('TurfGrid paints cells, overwrites opponent ink, and computes winner', () => {
  const stage = getStageSpec('chuo_courtyard');
  const emptyStage = { ...stage, obstacles: [] };
  const turf = new TurfGrid(emptyStage);
  const first = turf.paintCircle(0, 0, 2.5, 'orange');
  assert.ok(first > 0);
  const flipped = turf.paintCircle(0, 0, 2.5, 'cyan');
  assert.equal(flipped, first);
  assert.equal(determineWinner(turf.getStats()), 'cyan');
});

test('Player jumps onto climbable platform and submerge heals & boosts speed on own ink', () => {
  const stage = getStageSpec('chuo_courtyard');
  const jumper = makePlayer({ x: 0, y: 0, z: 0, grounded: true });
  const jumpRes = stepPlayerState(
    jumper,
    { moveX: 0, moveZ: 0, submergeHeld: false, shootHeld: false, jumpJustPressed: true },
    null,
    0.05,
    stage,
  );
  assert.equal(jumpRes.jumped, true);
  assert.ok(jumper.y > 0 && jumper.vy > 0);

  const swimmer = makePlayer({ team: 'orange', ink: 20, hp: 60, x: -20, z: 0 });
  stepPlayerState(
    swimmer,
    { moveX: 1, moveZ: 0, submergeHeld: true, shootHeld: false },
    'orange',
    0.5,
    stage,
  );
  assert.ok(swimmer.ink > 40);
  assert.ok(swimmer.hp > 70);
  assert.ok(swimmer.vx > 9.0);
});

test('Obstacle collision pushes player outside non-climbable wall and clamps to stage bounds', () => {
  const stage = getStageSpec('school_buildings');
  const wall = stage.obstacles.find((o) => o.kind === 'building_wall')!;
  const resolved = resolveObstacleCollision(wall.x, 0, wall.z, 0.52, stage);
  const insideX = Math.abs(resolved.x - wall.x) < wall.width * 0.5;
  const insideZ = Math.abs(resolved.z - wall.z) < wall.depth * 0.5;
  assert.equal(insideX && insideZ, false);

  const clamped = resolveObstacleCollision(999, 0, -999, 0.52, stage);
  assert.ok(clamped.x <= stage.width * 0.5 - 0.52);
  assert.ok(clamped.z >= -stage.depth * 0.5 + 0.52);
});

test('Host migration, room codes, balanced CPUs, and CPU AI across stages', () => {
  const code = generateRoomCode();
  assert.equal(code.length, 6);
  assert.equal(normalizeRoomCode('ab-12!cd'), 'AB12CD');

  const members: RosterMember[] = [
    { id: 'cpu-1', name: 'カイ', team: 'cyan', weapon: 'marker_roller', ready: true, isHost: false, isCpu: true, joinedAt: 1 },
    { id: 'peer-b', name: 'B', team: 'cyan', weapon: 'pen_shooter', ready: true, isHost: false, isCpu: false, joinedAt: 200 },
    { id: 'peer-a', name: 'A', team: 'orange', weapon: 'paint_charger', ready: false, isHost: false, isCpu: false, joinedAt: 100 },
  ];
  assert.equal(selectNextHost(members)?.id, 'peer-a');
  assert.equal(areAllHumansReady(members), false);
  members[2].ready = true;
  assert.equal(areAllHumansReady(members), true);

  const humans = [members[2]];
  assert.equal(assignBalancedTeam(humans), 'cyan');
  const cpus = buildCpuMembers(humans, 3);
  assert.equal(cpus.length, 3);

  const stage = getStageSpec('mega_campus');
  const turf = new TurfGrid(stage);
  turf.paintCircle(0, 0, 3, 'orange');
  const cpu = makePlayer({ id: 'cpu-1', team: 'orange', isCpu: true, ink: 8, x: 0, z: 0 });
  const dec = decideCpuAction(cpu, [cpu], turf, stage, 1.0);
  assert.equal(dec.submerge, true);
});

test('Waiting classroom blocks weapons inside chat zone, allows practice zone, and blocks kills', () => {
  assert.ok(WAITING_CLASSROOM_STAGE.obstacles.some((o) => o.kind === 'blackboard'));
  assert.equal(canFireInWaitingRoom(-8), false);
  assert.equal(canFireInWaitingRoom(0), false);
  assert.equal(canFireInWaitingRoom(6.5), true);
  assert.equal(canDamagePlayersInPhase('waiting_room'), false);
  assert.equal(canDamagePlayersInPhase('playing'), true);
});

test('Mouse look expands downward pitch and pointer lock activates in waiting_room and playing only', async () => {
  const { applyMouseLookDelta, shouldRequestPointerLockOnMouseDown } = await import('./rules');
  const looked = applyMouseLookDelta(0, 0, 100, -500);
  assert.ok(looked.yaw < 0);
  assert.equal(looked.pitch, 0.58);

  const lookedDown = applyMouseLookDelta(0, 0, -50, 999);
  assert.ok(lookedDown.yaw > 0);
  assert.equal(lookedDown.pitch, -0.88);

  assert.equal(shouldRequestPointerLockOnMouseDown('playing', 0), true);
  assert.equal(shouldRequestPointerLockOnMouseDown('waiting_room', 0), true);
  assert.equal(shouldRequestPointerLockOnMouseDown('waiting_room', 2), false);
  assert.equal(shouldRequestPointerLockOnMouseDown('weapon_select', 0), false);
  assert.equal(shouldRequestPointerLockOnMouseDown('title', 0), false);
  assert.equal(shouldRequestPointerLockOnMouseDown('host_setup', 0), false);
});

test('Multi-floor stages allow walking under 2F decks, climbing stairs, and painting 2F floors', () => {
  const stage = getStageSpec('school_buildings');
  const upperDeck = stage.obstacles.find((o) => o.kind === 'upper_floor')!;
  const stairs = stage.obstacles.find((o) => o.kind === 'stairs')!;
  assert.ok(upperDeck && stairs);

  // Walking at y=0 directly under a 2F upper_floor (baseY=2.9) is NOT blocked
  const underPos = resolveObstacleCollision(upperDeck.x, 0, upperDeck.z, 0.52, stage);
  assert.equal(underPos.x, upperDeck.x);
  assert.equal(underPos.z, upperDeck.z);

  // Midpoint of staircase gives positive elevated support height
  const stairSupport = getSupportHeightAt(stairs.x, stairs.z, 2.0, stage.obstacles);
  assert.ok(stairSupport > 1.0 && stairSupport < stairs.height);

  // TurfGrid tracks Layer 1 (2F) independently from Layer 0 (1F)
  const turf = new TurfGrid(stage);
  turf.reset(stage);
  const painted2F = turf.paintCircle(upperDeck.x, upperDeck.z, 2.5, 'orange', 1);
  assert.ok(painted2F > 0);
  assert.equal(turf.getCellTeamAt(upperDeck.x, upperDeck.z, upperDeck.height), 'orange');
  assert.equal(turf.getCellTeamAt(upperDeck.x, upperDeck.z, 0), null);

  // Point inside an enclosed perimeter building_wall reports blocked = true
  const perimeterWall = stage.obstacles.find((o) => o.id === 'sb-outer-n')!;
  const blockRes = isPointBlockedByObstacle(perimeterWall.x, 1.5, perimeterWall.z, stage.obstacles);
  assert.equal(blockRes.blocked, true);
  assert.equal(blockRes.hitObstacle?.id, 'sb-outer-n');
});

test('Local ceiling fade triggers only when player is underneath or occluded by upper_floor', () => {
  const stage = getStageSpec('school_buildings');
  const upperDeck = stage.obstacles.find((o) => o.kind === 'upper_floor')!;
  assert.ok(upperDeck);

  // Player standing under 2F deck with overhead camera -> should fade ceiling locally
  assert.equal(
    shouldFadeCeilingForView(
      upperDeck.x,
      5.5,
      upperDeck.z + 6,
      upperDeck.x,
      0,
      upperDeck.z,
      upperDeck,
    ),
    true,
  );

  // Player standing on TOP of 2F deck -> must stay opaque
  assert.equal(
    shouldFadeCeilingForView(
      upperDeck.x,
      6.5,
      upperDeck.z + 6,
      upperDeck.x,
      upperDeck.height,
      upperDeck.z,
      upperDeck,
    ),
    false,
  );

  // Player far away outdoors -> unobstructed
  assert.equal(
    shouldFadeCeilingForView(0, 4.5, 16, 0, 0, 10, upperDeck),
    false,
  );
});

test('Teams and team color palettes randomize every match while staying balanced', () => {
  const humans: RosterMember[] = [
    { id: 'h1', name: 'P1', team: 'orange', weapon: 'pen_shooter', ready: true, isHost: true, isCpu: false, joinedAt: 1 },
    { id: 'h2', name: 'P2', team: 'orange', weapon: 'marker_roller', ready: true, isHost: false, isCpu: false, joinedAt: 2 },
    { id: 'h3', name: 'P3', team: 'cyan', weapon: 'paint_charger', ready: true, isHost: false, isCpu: false, joinedAt: 3 },
  ];

  // Different RNG streams produce balanced rosters with mixed assignments
  let seedA = 0.1;
  const rA = randomizeTeamsForMatch(humans, 1, () => {
    seedA = (seedA * 9301 + 49297) % 233280 / 233280;
    return seedA;
  });
  let seedB = 0.85;
  const rB = randomizeTeamsForMatch(humans, 1, () => {
    seedB = (seedB * 7919 + 12345) % 104729 / 104729;
    return seedB;
  });

  for (const r of [rA, rB]) {
    assert.equal(r.length, 4);
    const orangeCount = r.filter((m) => m.team === 'orange').length;
    const cyanCount = r.filter((m) => m.team === 'cyan').length;
    assert.equal(orangeCount, 2);
    assert.equal(cyanCount, 2);
  }

  // Palette randomizer avoids repeating the previous palette ID and updates TEAM_COLORS
  const nextPalette = pickRandomTeamPalette(DEFAULT_TEAM_PALETTE.id, () => 0.25);
  assert.notEqual(nextPalette.id, DEFAULT_TEAM_PALETTE.id);
  applyActiveTeamPalette(nextPalette);
  assert.equal(TEAM_COLORS.orange.hex, nextPalette.orange.hex);
  assert.equal(TEAM_COLORS.cyan.label, nextPalette.cyan.label);

  // Restore default palette
  applyActiveTeamPalette(DEFAULT_TEAM_PALETTE);
});

test('Weapon balance tones down Stamp Dualies DPS and stages support 8 players (4 spawns per team)', () => {
  assert.equal(MAX_ROOM_PLAYERS, 8);
  const shooter = getWeaponSpec('pen_shooter');
  const dualies = getWeaponSpec('stamp_dualies');
  const shooterDps = (shooter.damage * shooter.pellets) / shooter.cooldownSec;
  const dualiesDps = (dualies.damage * dualies.pellets) / dualies.cooldownSec;
  // Dualies were nerfed from ~444 DPS down to stay within balanced parity of shooter
  assert.ok(dualiesDps < 260, `Expected nerfed Stamp Dualies DPS < 260, got ${dualiesDps}`);
  assert.ok(Math.abs(dualiesDps - shooterDps) / shooterDps < 0.25);

  for (const stage of STAGE_LIST) {
    assert.ok(stage.orangeSpawns.length >= 4, `${stage.id} needs >= 4 orange spawns`);
    assert.ok(stage.cyanSpawns.length >= 4, `${stage.id} needs >= 4 cyan spawns`);
  }

  const soloHuman: RosterMember[] = [
    { id: 'h1', name: 'P1', team: 'orange', weapon: 'pen_shooter', ready: true, isHost: true, isCpu: false, joinedAt: 1 },
  ];
  const sevenCpus = buildCpuMembers(soloHuman, 7);
  assert.equal(sevenCpus.length, 7);
  const fullMatch = randomizeTeamsForMatch(soloHuman, 99);
  assert.equal(fullMatch.length, 8);
  assert.equal(fullMatch.filter((m) => m.team === 'orange').length, 4);
  assert.equal(fullMatch.filter((m) => m.team === 'cyan').length, 4);
});

test('CPU difficulty levels scale gently and Gemini tactical orders guide CPU movement', () => {
  assert.ok(CPU_LEVEL_SPECS.easy.cooldownMult > CPU_LEVEL_SPECS.normal.cooldownMult);
  assert.ok(CPU_LEVEL_SPECS.normal.cooldownMult > CPU_LEVEL_SPECS.hard.cooldownMult);
  assert.ok(CPU_LEVEL_SPECS.easy.aimJitterRad > CPU_LEVEL_SPECS.hard.aimJitterRad);
  assert.ok(CPU_LEVEL_SPECS.hard.cooldownMult >= 1.4);

  const stage = getStageSpec('school_buildings');
  const turf = new TurfGrid(stage);
  const cpu = makePlayer({
    id: 'cpu-1',
    team: 'orange',
    isCpu: true,
    ink: 80,
    x: 0,
    z: 0,
    vx: 4,
    vz: 2,
    aiOrder: {
      id: 'cpu-1',
      mode: 'paint_flank',
      targetX: 18,
      targetZ: 8,
      prefer2F: false,
      reason: 'flank east wing',
    },
  });
  const dec = decideCpuAction(cpu, [cpu], turf, stage, 1.0, 'easy', 0.05);
  assert.ok(dec.moveX > 0 && dec.moveZ > 0);
});

test('Control settings allow remapping shooting from MouseLeft to keyboard keys', () => {
  const heldDefault = isControlActionHeld(
    DEFAULT_CONTROL_SETTINGS.shoot,
    DEFAULT_CONTROL_SETTINGS.shootAlt,
    new Set(),
    true,
    false,
  );
  assert.equal(heldDefault, true);

  const heldKeyPresetWithClickOnly = isControlActionHeld(
    KEY_PAINT_CONTROL_PRESET.shoot,
    KEY_PAINT_CONTROL_PRESET.shootAlt,
    new Set(),
    true,
    false,
  );
  assert.equal(heldKeyPresetWithClickOnly, false);

  const heldKeyPresetWithJ = isControlActionHeld(
    KEY_PAINT_CONTROL_PRESET.shoot,
    KEY_PAINT_CONTROL_PRESET.shootAlt,
    new Set(['KeyJ']),
    false,
    false,
  );
  assert.equal(heldKeyPresetWithJ, true);
  assert.equal(matchesControlBinding('KeyJ', KEY_PAINT_CONTROL_PRESET.shoot, null), true);
  assert.equal(formatInputBindingLabel('KeyJ'), 'J');
  assert.equal(formatInputBindingLabel('MouseLeft'), '左クリック');
});

test('Graphics lightweight presets and settings parsing preserve defaults and compute profile', () => {
  const legacyParsed = parseControlSettings(JSON.stringify({ shoot: 'KeyJ' }));
  assert.equal(legacyParsed.shoot, 'KeyJ');
  assert.equal(legacyParsed.simpleRendering, false);
  assert.equal(legacyParsed.disablePlayerAnimation, false);

  const light = applyGraphicsPreset(legacyParsed, 'light');
  assert.equal(light.shoot, 'KeyJ');
  assert.equal(light.simpleRendering, true);
  assert.equal(light.disablePlayerAnimation, true);

  const lightProfile = getGraphicsProfile(light, false);
  assert.equal(lightProfile.simpleRendering, true);
  assert.equal(lightProfile.disablePlayerAnimation, true);
  assert.equal(lightProfile.shadowsEnabled, false);
  assert.equal(lightProfile.pixelRatioCap, 1);

  const restored = applyGraphicsPreset(light, 'standard');
  assert.equal(restored.simpleRendering, false);
  assert.equal(restored.disablePlayerAnimation, false);
  const stdProfile = getGraphicsProfile(restored, false);
  assert.equal(stdProfile.shadowsEnabled, true);
  assert.equal(stdProfile.pixelRatioCap, 1.5);
});

test('Quick Play only creates a new room when no open room below player cap exists', () => {
  // Slot 0 unavailable (e.g., closed), Slot 1 open (2/8) -> MUST join Slot 1, never create Slot 0
  const decJoinOverCreate = selectQuickPlayAction([
    { slot: 0, status: 'unavailable' },
    { slot: 1, status: 'open', humanCount: 2, maxPlayers: 8 },
    { slot: 2, status: 'unavailable' },
  ]);
  assert.deepEqual(decJoinOverCreate, { action: 'join', slot: 1 });

  // Slot 0 full (8/8), Slot 1 open (5/8) -> MUST join Slot 1
  const decSkipFull = selectQuickPlayAction([
    { slot: 0, status: 'full', humanCount: 8, maxPlayers: 8 },
    { slot: 1, status: 'open', humanCount: 5, maxPlayers: 8 },
    { slot: 2, status: 'unavailable' },
  ]);
  assert.deepEqual(decSkipFull, { action: 'join', slot: 1 });

  // Multiple open rooms -> joins the more populated open room so players match together
  const decPreferPopulated = selectQuickPlayAction([
    { slot: 0, status: 'open', humanCount: 1, maxPlayers: 8 },
    { slot: 1, status: 'open', humanCount: 4, maxPlayers: 8 },
  ]);
  assert.deepEqual(decPreferPopulated, { action: 'join', slot: 1 });

  // Slot 0 & 1 full (8/8) and no open rooms -> NOW creates Slot 2
  const decCreateWhenFull = selectQuickPlayAction([
    { slot: 0, status: 'full', humanCount: 8, maxPlayers: 8 },
    { slot: 1, status: 'full', humanCount: 8, maxPlayers: 8 },
    { slot: 2, status: 'unavailable' },
  ]);
  assert.deepEqual(decCreateWhenFull, { action: 'create', slot: 2 });

  // Zero rooms exist yet -> creates Slot 0
  const decFirstRoom = selectQuickPlayAction([
    { slot: 0, status: 'unavailable' },
    { slot: 1, status: 'unavailable' },
  ]);
  assert.deepEqual(decFirstRoom, { action: 'create', slot: 0 });

  // All rooms full -> all_full
  const decAllFull = selectQuickPlayAction([
    { slot: 0, status: 'full', humanCount: 8, maxPlayers: 8 },
    { slot: 1, status: 'full', humanCount: 8, maxPlayers: 8 },
  ]);
  assert.deepEqual(decAllFull, { action: 'all_full' });
});

test('Online network RLE compression, paint coalescing, and compact player packing reduce bandwidth cleanly', () => {
  const stage = getStageSpec('chuo_courtyard');
  const turf = new TurfGrid(stage);
  turf.reset(stage);
  turf.paintCircle(0, 0, 3.2, 'orange', 0);
  turf.paintCircle(8, -4, 2.5, 'cyan', 0);

  const rle = encodeTurfRle(turf.cells);
  assert.ok(rle.length < turf.cells.length * 0.25, `Expected strong RLE compression, got ${rle.length} vs ${turf.cells.length}`);
  const decoded = decodeTurfRle(rle, turf.cells.length);
  assert.deepEqual(decoded, turf.cells);

  // applySnapshotIfChanged returns false on identical snapshot and true only when modified
  const targetTurf = new TurfGrid(stage);
  targetTurf.reset(stage);
  assert.equal(targetTurf.applySnapshotIfChanged(decoded), true);
  assert.equal(targetTurf.applySnapshotIfChanged(decoded), false);

  // Coalesce nearby same-team splats on the same floor into a single entry
  const queue: CompactPaintTuple[] = [];
  coalescePaintTuple(queue, 1.2345, 0, 2.3456, 1.4, 'orange');
  coalescePaintTuple(queue, 1.35, 0.05, 2.45, 1.75, 'orange');
  assert.equal(queue.length, 1);
  assert.equal(queue[0][3], 1.75);
  coalescePaintTuple(queue, 1.35, 0, 2.45, 1.4, 'cyan');
  assert.equal(queue.length, 2);

  const p = makePlayer({ x: 3.14159, y: 0, z: -2.71828, submerging: true, alive: true, splats: 2 });
  const tuple = packPlayerTuple(p);
  assert.equal(tuple[1], roundNetFloat(3.14159));
  assert.equal(tuple[3], -2.72);
  assert.equal((tuple[12] & 2) !== 0, true);
  assert.equal((tuple[12] & 8) !== 0, true);
});

test('All 6 BGM tracks are rich multi-section compositions (not monotonous loops)', async () => {
  const { compileBgmTrack, midiToFreq } = await import('./bgm');
  const trackIds = ['title', 'lobby', 'battle', 'climax', 'victory', 'defeat'] as const;

  for (const id of trackIds) {
    const compiled = compileBgmTrack(id);
    assert.ok(compiled.totalBars >= 16, `${id} should span >= 16 bars, got ${compiled.totalBars}`);
    assert.ok(compiled.spec.sections.length >= 2, `${id} should have multiple sections`);
    const uniqueLeads = new Set(
      compiled.steps.map((s) => s.leadNote).filter((n): n is number => n !== null),
    );
    const uniqueChords = new Set(compiled.steps.map((s) => s.chordNotes.join(',')));
    const drumSteps = compiled.steps.filter((s) => s.kick > 0 || s.snare > 0).length;
    assert.ok(uniqueLeads.size >= 6, `${id} should use rich melodic range`);
    assert.ok(uniqueChords.size >= 4, `${id} should progress through >= 4 distinct chords`);
    assert.ok(drumSteps >= 20, `${id} should have active drum groove`);
  }

  assert.ok(Math.abs(midiToFreq(69) - 440) < 0.001);
});

test('ReplayRecorder, seeking interpolation, camera viewpoints, and MP4 header validation work cleanly', async () => {
  const {
    ReplayRecorder,
    computeReplayCameraPose,
    findEventCursorAtTime,
    getReplayBgmTrackAtTime,
    lerpAngle,
    sampleReplayFrameAt,
  } = await import('./replay');
  const { formatReplayFilename, isValidMp4Buffer } = await import('./replayExporter');

  const stage = getStageSpec('chuo_courtyard');
  const turf = new TurfGrid(stage);
  turf.reset(stage);

  const p1 = makePlayer({ id: 'p1', name: 'P1', team: 'orange', x: 0, z: 0, yaw: 0.1 });
  const p2 = makePlayer({ id: 'p2', name: 'CPU1', team: 'cyan', isCpu: true, x: 4, z: -3, yaw: Math.PI });

  const rec = new ReplayRecorder();
  rec.begin({
    stageId: stage.id,
    stageName: stage.name,
    matchConfigDurationSec: 60,
    localPlayerId: 'p1',
    teamPalette: DEFAULT_TEAM_PALETTE,
    roster: [
      { id: 'p1', name: 'P1', team: 'orange', weapon: 'pen_shooter', isCpu: false },
      { id: 'p2', name: 'CPU1', team: 'cyan', weapon: 'marker_roller', isCpu: true },
    ],
    initialCells: turf.cells,
    initialUpperCells: turf.upperCells,
  });

  rec.maybeRecordFrame(0, 60, 5, 5, [p1, p2], true);
  rec.recordSplat(0.2, 2, 0, 2, 1.5, 'orange');
  rec.recordAudioCue(0.2, 'shot');
  p1.x = 4;
  p1.yaw = -0.1;
  rec.maybeRecordFrame(1.0, 25, 18, 12, [p1, p2], true);

  const data = rec.finalize(1.0, 'orange', 18, 12, [], [p1, p2])!;
  assert.ok(data);
  assert.equal(data.frames.length, 2);
  assert.equal(data.splats.length, 1);
  assert.equal(data.audioCues.length, 1);

  // Shortest-arc angle interpolation wraps cleanly across PI/-PI
  const wrapped = lerpAngle(Math.PI - 0.1, -Math.PI + 0.1, 0.5);
  assert.ok(Math.abs(Math.abs(wrapped) - Math.PI) < 0.05);

  const mid = sampleReplayFrameAt(data.frames, 0.5)!;
  assert.ok(Math.abs(mid.players[0].x - 2.0) < 0.01);
  assert.equal(findEventCursorAtTime(data.splats, 0.1), 0);
  assert.equal(findEventCursorAtTime(data.splats, 0.2), 1);

  assert.equal(getReplayBgmTrackAtTime(data, 0), 'battle');
  assert.equal(getReplayBgmTrackAtTime(data, 1.0), 'climax');

  const pov = computeReplayCameraPose('pov', mid.players[0], stage, 0.5);
  assert.equal(pov.hideTargetRig, true);
  const follow = computeReplayCameraPose('follow', mid.players[0], stage, 0.5);
  assert.equal(follow.hideTargetRig, false);
  const overhead = computeReplayCameraPose('overhead', mid.players[0], stage, 0.5);
  assert.ok(overhead.posY >= 20);
  const orbit = computeReplayCameraPose('orbit', mid.players[0], stage, 0.5);
  assert.ok(Number.isFinite(orbit.posX) && Number.isFinite(orbit.posZ));

  const validHeader = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
  assert.equal(isValidMp4Buffer(validHeader), true);
  assert.equal(isValidMp4Buffer(new Uint8Array([1, 2, 3, 4])), false);
  const filename = formatReplayFilename(Date.now(), 2);
  assert.ok(filename.startsWith('campus-splash-replay-'));
  assert.ok(filename.endsWith('-2x.mp4'));
});

test('Avatar and ink customization parsing, lookups, and CPU defaults work cleanly', () => {
  assert.equal(AVATAR_HAIR_OPTIONS.length, 5);
  assert.equal(AVATAR_EYEWEAR_OPTIONS.length, 4);
  assert.equal(AVATAR_SKIN_OPTIONS.length, 5);
  assert.equal(AVATAR_OUTFIT_OPTIONS.length, 6);
  assert.equal(AVATAR_INK_STYLE_OPTIONS.length, 5);

  const fallback = parseAvatarCustomization('{broken json');
  assert.deepEqual(fallback, DEFAULT_AVATAR_CUSTOMIZATION);

  const partial = parseAvatarCustomization(
    JSON.stringify({
      hairStyle: 'ponytail',
      eyewear: 'goggles',
      skinTone: 'invalid_skin',
      outfitColor: 'mint_hoodie',
      inkStyle: 'neon',
    }),
  );
  assert.equal(partial.hairStyle, 'ponytail');
  assert.equal(partial.eyewear, 'goggles');
  assert.equal(partial.skinTone, DEFAULT_AVATAR_CUSTOMIZATION.skinTone);
  assert.equal(partial.outfitColor, 'mint_hoodie');
  assert.equal(partial.inkStyle, 'neon');

  const colors = getAvatarOptionColors(partial);
  assert.equal(colors.outfit.id, 'mint_hoodie');
  assert.equal(colors.skin.id, DEFAULT_AVATAR_CUSTOMIZATION.skinTone);

  const inkSpec = getInkStyleSpec('glitter');
  assert.equal(inkSpec.id, 'glitter');
  assert.ok(inkSpec.metalness > 0.2);

  const cpuAvatar0 = pickCpuAvatar(0);
  const cpuAvatar1 = pickCpuAvatar(1);
  assert.notEqual(cpuAvatar0.hairStyle, cpuAvatar1.hairStyle);
  assert.notEqual(cpuAvatar0.inkStyle, cpuAvatar1.inkStyle);

  const human: RosterMember = {
    id: 'h1',
    name: 'Host',
    team: 'orange',
    weapon: 'pen_shooter',
    avatar: partial,
    ready: true,
    isHost: true,
    isCpu: false,
    joinedAt: 1,
  };
  const cpus = buildCpuMembers([human], 3);
  assert.equal(cpus.length, 3);
  for (const cpu of cpus) {
    assert.ok(cpu.avatar);
    assert.ok(AVATAR_INK_STYLE_OPTIONS.some((s) => s.id === cpu.avatar!.inkStyle));
  }

  const randomized = randomizeTeamsForMatch([human], 2, () => 0.35);
  const randHost = randomized.find((m) => m.id === 'h1');
  assert.deepEqual(randHost?.avatar, partial);
  assert.ok(randomized.some((m) => m.isCpu && Boolean(m.avatar)));
});

test('Remodeled campus stages use fictional Aoba Campus branding without real-school names', () => {
  const mega = getStageSpec('mega_campus');
  assert.ok(mega.name.includes('あおば学園'));
  const forbidden = ['芝柏', 'グリーンホール', '交流館', '中央棟', '第1グラウンド', '第2・第3', '弓道場', '中学棟', '高校棟'];
  for (const stage of STAGE_LIST) {
    const joined = `${stage.name} ${stage.subtitle} ${stage.description}`;
    for (const term of forbidden) {
      assert.equal(joined.includes(term), false, `Stage ${stage.id} must not contain ${term}`);
    }
  }
});

test('New Special Weapons, Passive Gears, Damage Mitigation, and Dash Armor physics work accurately', () => {
  assert.equal(SPECIAL_LIST.length, 3);
  assert.equal(GEAR_LIST.length, 4);

  const nova = getSpecialSpec('ink_nova');
  assert.ok((nova.burstRadius ?? 0) >= 7.0);
  const armorGear = getGearSpec('cushion_guard');
  assert.ok((armorGear.damageTakenMult ?? 1) < 1.0);

  assert.equal(getPlayerMaxInk('ink_tank_pro'), 125);
  assert.equal(getPlayerMaxInk('turbo_sneakers'), 100);
  assert.equal(getBombInkCost('bomber_pouch'), 30);
  assert.equal(getSpecialChargeMult('bomber_pouch'), 1.25);

  const parsed = parseLoadoutPreferences(
    JSON.stringify({ weapon: 'glue_slosher', specialWeapon: 'dash_armor', gear: 'cushion_guard' }),
  );
  assert.equal(parsed.weapon, 'glue_slosher');
  assert.equal(parsed.specialWeapon, 'dash_armor');
  assert.equal(parsed.gear, 'cushion_guard');

  const armored = makePlayer({
    gear: 'cushion_guard',
    armorHp: 60,
    hp: 100,
    specialActiveTimer: 4.0,
    activeSpecialKind: 'dash_armor',
  });
  const hit1 = applyDamageMitigation(armored, 50); // 50 * 0.8 = 40 absorbed by armor
  assert.equal(hit1.armorAbsorbed, 40);
  assert.equal(hit1.hpDamage, 0);
  assert.equal(hit1.nextArmorHp, 20);

  armored.armorHp = 20;
  const hit2 = applyDamageMitigation(armored, 50); // 40 total -> 20 armor, 20 hp
  assert.equal(hit2.armorAbsorbed, 20);
  assert.equal(hit2.hpDamage, 20);
  assert.equal(hit2.nextArmorHp, 0);

  // Dash Armor boosts sprint speed and protects from enemy ink damage
  const stage = getStageSpec('science_rooftop');
  const dashRunner = makePlayer({
    team: 'orange',
    gear: 'turbo_sneakers',
    armorHp: 60,
    hp: 100,
    specialActiveTimer: 5.0,
    activeSpecialKind: 'dash_armor',
  });
  const dashRes = stepPlayerState(
    dashRunner,
    { moveX: 1, moveZ: 0, submergeHeld: false, shootHeld: false },
    'cyan',
    0.25,
    stage,
  );
  assert.equal(dashRes.diedFromInk, false);
  assert.equal(dashRunner.hp, 100);
  assert.ok(dashRunner.vx > 11.0, `Expected high dash armor speed > 11, got ${dashRunner.vx}`);

  // packPlayerTuple sets bit 16 when dash_armor is active
  const packed = packPlayerTuple(dashRunner);
  assert.equal((packed[12] & 16) !== 0, true);
});

test('Science Rooftop and Library Atrium stages feature distinct elevation decks, solar panels, and bookshelves', () => {
  const rooftop = getStageSpec('science_rooftop');
  assert.equal(rooftop.theme, 'rooftop');
  assert.ok(rooftop.upperFloorY !== undefined && rooftop.upperFloorY > 2.5);
  assert.ok(rooftop.obstacles.some((o) => o.kind === 'solar_panel'));
  assert.ok(rooftop.obstacles.some((o) => o.kind === 'stairs'));

  const library = getStageSpec('library_atrium');
  assert.equal(library.theme, 'library');
  assert.ok(library.upperFloorY !== undefined && library.upperFloorY > 2.5);
  assert.ok(library.obstacles.some((o) => o.kind === 'bookshelf'));
  assert.ok(library.obstacles.some((o) => o.kind === 'upper_floor'));

  const libTurf = new TurfGrid(library);
  libTurf.reset(library);
  const deck = library.obstacles.find((o) => o.kind === 'upper_floor')!;
  assert.ok(libTurf.paintCircle(deck.x, deck.z, 2.0, 'cyan', 1) > 0);
});

test('Jump Pads launch players upward across all stages and weapon actions / keybinds stay valid', () => {
  for (const stage of STAGE_LIST) {
    assert.ok(
      stage.obstacles.some((o) => o.kind === 'jump_pad'),
      `${stage.id} should include at least one jump_pad`,
    );
  }
  const rooftop = getStageSpec('science_rooftop');
  const pad = rooftop.obstacles.find((o) => o.kind === 'jump_pad')!;
  const jumper = makePlayer({ x: pad.x, z: pad.z, y: pad.height, vy: 0, grounded: true });
  const padRes = stepPlayerState(
    jumper,
    { moveX: 0, moveZ: 0, submergeHeld: false, shootHeld: false },
    null,
    0.016,
    rooftop,
  );
  assert.equal(padRes.jumpPadTriggered, true);
  assert.ok(jumper.vy >= 16, `Expected strong upward jump pad launch >= 16, got ${jumper.vy}`);
  assert.equal(jumper.grounded, false);

  for (const weapon of WEAPON_LIST) {
    assert.ok(weapon.weaponAction.name.length > 0);
    assert.ok(weapon.weaponAction.cooldownSec > 0);
    assert.ok(weapon.weaponAction.inkCost > 0);
  }
  const legacyControls = parseControlSettings(JSON.stringify({ shoot: 'MouseLeft' }));
  assert.equal(legacyControls.weaponAction, DEFAULT_CONTROL_SETTINGS.weaponAction);
});

test('Damage direction angle, MVP match awards, and career XP/rank progression work accurately', () => {
  // Viewer facing -Z (yaw = 0)
  const front = computeDamageDirectionAngle(0, 0, 0, 0, -10);
  assert.ok(Math.abs(front) < 0.01, `Expected front angle ~0, got ${front}`);
  const right = computeDamageDirectionAngle(0, 0, 0, 10, 0);
  assert.ok(Math.abs(right - Math.PI / 2) < 0.01, `Expected right angle ~PI/2, got ${right}`);
  const behind = computeDamageDirectionAngle(0, 0, 0, 0, 10);
  assert.ok(Math.abs(Math.abs(behind) - Math.PI) < 0.01, `Expected behind angle ~PI, got ${behind}`);
  const left = computeDamageDirectionAngle(0, 0, 0, -10, 0);
  assert.ok(Math.abs(left + Math.PI / 2) < 0.01, `Expected left angle ~-PI/2, got ${left}`);

  const { mvpId, awards } = computeMatchAwards(
    [
      { id: 'p1', name: 'Aoi', team: 'orange', weapon: 'pen_shooter', isCpu: false, splats: 2, paintedCells: 620 },
      { id: 'p2', name: 'Ren', team: 'orange', weapon: 'paint_charger', isCpu: true, splats: 6, paintedCells: 310 },
      { id: 'p3', name: 'Mio', team: 'cyan', weapon: 'marker_roller', isCpu: true, splats: 1, paintedCells: 580 },
    ],
    'orange',
  );
  assert.equal(mvpId, 'p2');
  assert.equal(awards.find((a) => a.badge === 'mvp')?.playerId, 'p2');
  assert.equal(awards.find((a) => a.badge === 'paint')?.playerId, 'p1');
  assert.equal(awards.find((a) => a.badge === 'splat')?.playerId, 'p2');

  const initialCareer = parseCareerStats('{bad json');
  assert.equal(initialCareer.matchesPlayed, 0);
  assert.equal(initialCareer.xp, 0);

  const r1 = getRankInfoForXp(0);
  assert.equal(r1.level, 1);

  const rec = recordMatchCareerStats(initialCareer, {
    result: 'win',
    paintedCells: 600,
    splats: 4,
    isMvp: true,
  });
  assert.equal(rec.next.matchesPlayed, 1);
  assert.equal(rec.next.wins, 1);
  assert.equal(rec.next.winStreak, 1);
  assert.equal(rec.next.totalPaintedCells, 600);
  assert.equal(rec.next.totalSplats, 4);
  assert.ok(rec.xpEarned >= 200);
  const r2 = getRankInfoForXp(rec.next.xp);
  assert.ok(r2.level >= 2, `Expected rank up to >= Lv.2, got Lv.${r2.level}`);
});

test('Achievements unlock on battle/paint/splat milestones and player titles resolve safely', () => {
  const starterCareer = parseCareerStats(
    JSON.stringify({
      matchesPlayed: 0,
      wins: 0,
      totalPaintedCells: 0,
      totalSplats: 0,
      equippedTitleId: 'paint_3000', // locked on fresh career -> should fall back to starter
    }),
  );
  assert.equal(resolveEquippedPlayerTitle(starterCareer).id, 'starter');
  assert.equal(resolveEquippedPlayerTitle(starterCareer).label, '新入生');

  const afterMatch = recordMatchCareerStats(starterCareer, {
    result: 'win',
    paintedCells: 620,
    splats: 3,
    isMvp: false,
  }).next;

  const progressList = getAchievementProgressList(afterMatch);
  assert.equal(progressList.find((a) => a.spec.id === 'battle_1')?.unlocked, true);
  assert.equal(progressList.find((a) => a.spec.id === 'win_1')?.unlocked, true);
  assert.equal(progressList.find((a) => a.spec.id === 'paint_500')?.unlocked, true);
  assert.equal(progressList.find((a) => a.spec.id === 'splat_1')?.unlocked, true);
  assert.equal(progressList.find((a) => a.spec.id === 'paint_3000')?.unlocked, false);

  const equipped = { ...afterMatch, equippedTitleId: 'paint_500' };
  const resolved = resolveEquippedPlayerTitle(equipped);
  assert.equal(resolved.id, 'paint_500');
  assert.equal(resolved.label, 'キャンパス塗り師');

  const titleOpts = getPlayerTitleOptions(equipped);
  assert.equal(titleOpts[0].id, 'starter');
  assert.equal(titleOpts.find((t) => t.id === 'paint_500')?.unlocked, true);
  assert.equal(titleOpts.find((t) => t.id === 'paint_15000')?.unlocked, false);

  const parsedEquipped = parseCareerStats(JSON.stringify(equipped));
  assert.equal(parsedEquipped.equippedTitleId, 'paint_500');
  assert.equal(formatPaintedAreaSqm(620), '155.0㎡');
});

test('WallInkStore paints, detects faces, and overwrites with enemy ink accurately', () => {
  const stage = getStageSpec('chuo_courtyard');
  const wall = stage.obstacles.find((o) => isObstacleWallPaintable(o) && o.height >= 2.2)!;
  assert.ok(wall, 'Expected a tall paintable wall in chuo_courtyard');

  const store = new WallInkStore();
  store.configureForStage(stage);

  const hitZ = wall.z + wall.depth * 0.5;
  const hit = detectProjectileWallFace(
    wall.x,
    1.1,
    hitZ - 0.1,
    wall.x,
    1.1,
    hitZ + 0.5,
    wall,
  );
  assert.ok(hit);
  assert.equal(hit.face, 'pz');

  // Top-down drop onto top of obstacle is not a side wall hit
  const topHit = detectProjectileWallFace(
    wall.x,
    wall.height - 0.05,
    wall.z,
    wall.x,
    wall.height + 0.6,
    wall.z,
    wall,
  );
  assert.equal(topHit, null);

  assert.ok(store.paintCircle(wall, 'pz', wall.x, 1.1, hitZ, 1.2, 'orange') > 0);
  assert.equal(store.getTeamAt(wall, 'pz', wall.x, 1.1, hitZ), 'orange');
  assert.equal(store.getTeamAt(wall, 'nz', wall.x, 1.1, wall.z - wall.depth * 0.5), null);

  // Enemy ink overwrites same spot
  assert.ok(store.paintCircle(wall, 'pz', wall.x, 1.1, hitZ, 1.2, 'cyan') > 0);
  assert.equal(store.getTeamAt(wall, 'pz', wall.x, 1.1, hitZ), 'cyan');
});

test('Walking into a wall painted with own ink auto-submerges and climbs upward', () => {
  const testStage = {
    ...getStageSpec('chuo_courtyard'),
    obstacles: [
      {
        id: 'test-wall',
        kind: 'wall' as const,
        x: 0,
        z: -5,
        width: 4,
        depth: 1,
        height: 4,
      },
    ],
  };
  const wall = testStage.obstacles[0];
  const wallInk = new WallInkStore();
  wallInk.configureForStage(testStage);

  const p = makePlayer({ team: 'orange', x: 0, y: 0, z: -3.9, grounded: true });
  // Unpainted wall does not submerge
  const dryRes = stepPlayerState(
    p,
    { moveX: 0, moveZ: -1, submergeHeld: false, shootHeld: false },
    null,
    0.05,
    testStage,
    { wallInk },
  );
  assert.equal(dryRes.wallSubmerged, false);
  assert.equal(p.y, 0);

  // Enemy-inked wall does not submerge
  wallInk.paintCircle(wall, 'pz', 0, 1.2, -4.5, 2.0, 'cyan');
  const enemyRes = stepPlayerState(
    p,
    { moveX: 0, moveZ: -1, submergeHeld: false, shootHeld: false },
    null,
    0.05,
    testStage,
    { wallInk },
  );
  assert.equal(enemyRes.wallSubmerged, false);

  // Own-inked wall auto-submerges when walking toward it (no Shift needed) and climbs!
  wallInk.paintCircle(wall, 'pz', 0, 1.2, -4.5, 2.2, 'orange');
  const climbRes = stepPlayerState(
    p,
    { moveX: 0, moveZ: -1, submergeHeld: false, shootHeld: false },
    null,
    0.05,
    testStage,
    { wallInk },
  );
  assert.equal(climbRes.wallSubmerged, true);
  assert.equal(p.wallSubmerged, true);
  assert.equal(p.submerging, true);
  assert.ok(p.y > 0.2, `Expected player to climb up painted wall, got y=${p.y}`);
});

test('Losing own ink while submerged kills player immediately on floor or wall', () => {
  const stage = getStageSpec('chuo_courtyard');
  const floorPlayer = makePlayer({ team: 'orange', x: -10, y: 0, z: 0, grounded: true });

  // Submerge safely on own floor ink
  const res1 = stepPlayerState(
    floorPlayer,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    'orange',
    0.05,
    stage,
    { allowSubmergeLossDeath: true, getFloorTeamAt: () => 'orange' },
  );
  assert.equal(res1.diedFromInk, false);
  assert.equal(floorPlayer.alive, true);
  assert.equal(floorPlayer.submergedInOwnInk, true);

  // Own ink disappears from that exact spot (enemy paint) -> instant death
  const res2 = stepPlayerState(
    floorPlayer,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    'cyan',
    0.016,
    stage,
    { allowSubmergeLossDeath: true, getFloorTeamAt: () => 'cyan' },
  );
  assert.equal(res2.diedFromInk, true);
  assert.equal(res2.diedFromSubmergeLoss, true);
  assert.equal(floorPlayer.alive, false);
  assert.equal(floorPlayer.hp, 0);

  // Also dies when ink disappears to neutral (null)
  const neutralPlayer = makePlayer({ team: 'orange', x: -10, y: 0, z: 0, grounded: true });
  stepPlayerState(
    neutralPlayer,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    'orange',
    0.05,
    stage,
    { allowSubmergeLossDeath: true, getFloorTeamAt: () => 'orange' },
  );
  const resNeutral = stepPlayerState(
    neutralPlayer,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    null,
    0.016,
    stage,
    { allowSubmergeLossDeath: true, getFloorTeamAt: () => null },
  );
  assert.equal(resNeutral.diedFromSubmergeLoss, true);
  assert.equal(neutralPlayer.alive, false);

  // Releasing submerge safely exits without dying even when ink changes
  const safeExit = makePlayer({ team: 'orange', x: -10, y: 0, z: 0, grounded: true });
  stepPlayerState(
    safeExit,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    'orange',
    0.05,
    stage,
    { allowSubmergeLossDeath: true, getFloorTeamAt: () => 'orange' },
  );
  const exitRes = stepPlayerState(
    safeExit,
    { moveX: 0, moveZ: 0, submergeHeld: false, shootHeld: false },
    null,
    0.016,
    stage,
    { allowSubmergeLossDeath: true, getFloorTeamAt: () => null },
  );
  assert.equal(exitRes.diedFromInk, false);
  assert.equal(safeExit.alive, true);

  // Wall submerge ink-loss instant death
  const testStage = {
    ...stage,
    obstacles: [{ id: 'w1', kind: 'wall' as const, x: 0, z: -5, width: 4, depth: 1, height: 4 }],
  };
  const wallInk = new WallInkStore();
  wallInk.configureForStage(testStage);
  wallInk.paintCircle(testStage.obstacles[0], 'pz', 0, 1.0, -4.5, 2.0, 'orange');
  const wallPlayer = makePlayer({ team: 'orange', x: 0, y: 0.4, z: -3.9, grounded: false });
  stepPlayerState(
    wallPlayer,
    { moveX: 0, moveZ: -1, submergeHeld: true, shootHeld: false },
    null,
    0.03,
    testStage,
    { wallInk, allowSubmergeLossDeath: true },
  );
  assert.equal(wallPlayer.wallSubmerged, true);
  // Enemy paints over wall spot while player is submerged in wall
  wallInk.paintCircle(testStage.obstacles[0], 'pz', 0, 1.0, -4.5, 2.5, 'cyan');
  const wallLossRes = stepPlayerState(
    wallPlayer,
    { moveX: 0, moveZ: -1, submergeHeld: true, shootHeld: false },
    null,
    0.016,
    testStage,
    { wallInk, allowSubmergeLossDeath: true },
  );
  assert.equal(wallLossRes.diedFromSubmergeLoss, true);
  assert.equal(wallPlayer.alive, false);

  // Waiting room (allowSubmergeLossDeath: false) stays safe
  const practice = makePlayer({ team: 'orange', x: 0, y: 0, z: 0, grounded: true });
  stepPlayerState(
    practice,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    'orange',
    0.05,
    stage,
    { allowSubmergeLossDeath: false, getFloorTeamAt: () => 'orange' },
  );
  const pracRes = stepPlayerState(
    practice,
    { moveX: 0, moveZ: 0, submergeHeld: true, shootHeld: false },
    null,
    0.016,
    stage,
    { allowSubmergeLossDeath: false, getFloorTeamAt: () => null },
  );
  assert.equal(pracRes.diedFromInk, false);
  assert.equal(practice.alive, true);
});

test('ReplayRecorder preserves floor splats, wall splats, and wallSubmerged frames', () => {
  const recorder = new ReplayRecorder();
  const p = makePlayer({ wallSubmerged: true, wallNormalX: 0, wallNormalZ: 1 });
  recorder.begin({
    stageId: 'chuo_courtyard',
    stageName: '中央コートヤード',
    matchConfigDurationSec: 60,
    localPlayerId: p.id,
    teamPalette: DEFAULT_TEAM_PALETTE,
    roster: [
      {
        id: p.id,
        name: p.name,
        team: p.team,
        weapon: p.weapon,
        isCpu: false,
      },
    ],
    initialCells: new Uint8Array(10),
    initialUpperCells: new Uint8Array(0),
  });
  recorder.recordSplat(0.4, 1, 0, 2, 1.5, 'orange', 'neon');
  recorder.recordWallSplat(0.6, 'w1', 'pz', 0, 1.2, -4.5, 1.1, 'orange', 'glitter');
  recorder.maybeRecordFrame(0.6, 59.4, 12, 8, [p], true);
  const data = recorder.finalize(1.0, 'orange', 12, 8, [], [p]);
  assert.ok(data);
  assert.equal(data.splats.length, 1);
  assert.equal(data.splats[0].inkStyle, 'neon');
  assert.equal(data.wallSplats?.length, 1);
  assert.equal(data.wallSplats?.[0].obstacleId, 'w1');
  assert.equal(data.wallSplats?.[0].face, 'pz');
  assert.equal(data.wallSplats?.[0].inkStyle, 'glitter');
  assert.equal(data.frames[0].players[0].wallSubmerged, true);
});






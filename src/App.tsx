import { useCallback, useEffect, useRef, useState } from 'react';
import { ControlsModal } from './components/ControlsModal';
import { GameHud } from './components/GameHud';
import { HostSetupScreen } from './components/HostSetupScreen';
import { LobbyModal } from './components/LobbyModal';
import { MyPageModal } from './components/MyPageModal';
import { PauseModal, ResultModal, type CareerMatchDelta } from './components/PauseAndResultModal';
import { ReplayOverlay } from './components/ReplayOverlay';
import { TitleScreen } from './components/TitleScreen';
import { WaitingRoomOverlay } from './components/WaitingRoomOverlay';
import { WeaponSelectScreen } from './components/WeaponSelectScreen';
import { soundEngine } from './game/audio';
import { PeerNetworkManager } from './game/network';
import {
  DEFAULT_TEAM_PALETTE,
  computeMatchAwards,
  getRankInfoForXp,
  loadAvatarCustomization,
  loadCareerStats,
  loadControlSettings,
  loadLoadoutPreferences,
  recordMatchCareerStats,
  saveAvatarCustomization,
  saveCareerStats,
  saveControlSettings,
  saveLoadoutPreferences,
} from './game/rules';
import { SceneController } from './game/SceneController';
import type {
  AvatarCustomization,
  CareerStats,
  ChatMessage,
  ControlSettings,
  CpuLevel,
  GamePhase,
  GearId,
  HudSnapshot,
  LobbyStage,
  MatchConfig,
  ReplayData,
  ReplayPlaybackSnapshot,
  RosterMember,
  RoomMode,
  SpecialWeaponId,
  StageId,
  TeamPalette,
  WeaponId,
} from './game/types';
import { DEFAULT_GEAR_ID, DEFAULT_SPECIAL_WEAPON } from './game/weapons';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  stageId: 'chuo_courtyard',
  stageName: 'アトリエ中庭＆テラス',
  countdownTimer: 0,
  timeRemaining: 90,
  orangePct: 0,
  cyanPct: 0,
  localName: 'プレイヤー',
  localHp: 100,
  localMaxHp: 100,
  localArmorHp: 0,
  localInk: 100,
  localMaxInk: 100,
  localSpecial: 0,
  localSpecialActive: false,
  localActiveSpecialKind: undefined,
  localWeapon: 'pen_shooter',
  localSpecialWeapon: DEFAULT_SPECIAL_WEAPON,
  localGear: DEFAULT_GEAR_ID,
  localSubmerging: false,
  localOnOwnInk: false,
  localOnEnemyInk: false,
  localAlive: true,
  localRespawnTimer: 0,
  localTeam: 'orange',
  teamPalette: DEFAULT_TEAM_PALETTE,
  localSplats: 0,
  localPaintedCells: 0,
  waitingInPracticeZone: false,
  pointerLocked: false,
  winner: null,
  weaponActionName: 'バーストステップ',
  weaponActionCooldown: 0,
  weaponActionCooldownMax: 3.2,
  hitMarkerSeq: 0,
  hitMarkerKo: false,
  damageDirAngle: 0,
  damageDirSeq: 0,
  activePings: [],
  killFeed: [],
  scoreboard: [],
};

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const networkRef = useRef<PeerNetworkManager | null>(null);
  const skipNextCountdownRef = useRef(false);
  const phaseRef = useRef<GamePhase>('title');

  const initialLoadoutRef = useRef(loadLoadoutPreferences());
  const recordedMatchFlagRef = useRef(false);
  const [playerName, setPlayerName] = useState('プレイヤー');
  const [avatar, setAvatar] = useState<AvatarCustomization>(() => loadAvatarCustomization());
  const [careerStats, setCareerStats] = useState<CareerStats>(() => loadCareerStats());
  const [careerDelta, setCareerDelta] = useState<CareerMatchDelta | null>(null);
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponId>(initialLoadoutRef.current.weapon);
  const [selectedSpecialWeapon, setSelectedSpecialWeapon] = useState<SpecialWeaponId>(
    initialLoadoutRef.current.specialWeapon,
  );
  const [selectedGear, setSelectedGear] = useState<GearId>(initialLoadoutRef.current.gear);
  const [phase, setPhase] = useState<GamePhase>('title');
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [controls, setControls] = useState<ControlSettings>(() => loadControlSettings());
  const [controlsModalOpen, setControlsModalOpen] = useState(false);
  const [myPageOpen, setMyPageOpen] = useState(false);

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [lobbyState, setLobbyState] = useState<{
    connected: boolean;
    isHost: boolean;
    roomCode: string;
    mode: RoomMode;
    localPeerId: string;
    roster: RosterMember[];
    config: MatchConfig;
    lobbyStage: LobbyStage;
    inMatch: boolean;
    teamPalette: TeamPalette;
  }>({
    connected: false,
    isHost: false,
    roomCode: '',
    mode: 'private',
    localPeerId: '',
    roster: [],
    config: {
      stageId: 'chuo_courtyard',
      durationSec: 90,
      cpuCount: 0,
      cpuLevel: 'normal',
      mode: 'private',
    },
    lobbyStage: 'weapon_select',
    inMatch: false,
    teamPalette: DEFAULT_TEAM_PALETTE,
  });
  const [statusText, setStatusText] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [replayData, setReplayData] = useState<ReplayData | null>(null);
  const [replaySnapshot, setReplaySnapshot] = useState<ReplayPlaybackSnapshot>({
    playing: false,
    currentTime: 0,
    duration: 0,
    speed: 1,
    cameraMode: 'follow',
    targetPlayerId: '',
    timeRemaining: 0,
    orangePct: 0,
    cyanPct: 0,
    bgmEnabled: true,
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const net = new PeerNetworkManager({
      onStatus: (text) => setStatusText(text),
      onLobbyState: (info) => {
        setLobbyState(info);
        if (info.connected && !info.inMatch) {
          setConnectModalOpen(false);
          const selfMember = info.roster.find((m) => m.id === info.localPeerId);
          const team = selfMember?.team ?? 'orange';
          const selfReady = Boolean(selfMember?.ready);
          const isHostOrSolo = info.isHost || info.mode === 'solo';

          if (!selfReady) {
            if (phaseRef.current !== 'weapon_select') {
              controllerRef.current?.enterWeaponSelect(net.localWeapon, team);
            } else {
              controllerRef.current?.updateShowcaseWeapon(net.localWeapon, team);
            }
          } else if (isHostOrSolo) {
            if (phaseRef.current !== 'host_setup') {
              controllerRef.current?.enterHostSetup(info.config.stageId);
            } else {
              controllerRef.current?.loadStage(info.config.stageId);
            }
          } else {
            if (phaseRef.current !== 'waiting_room') {
              controllerRef.current?.enterWaitingRoom(info.localPeerId, info.roster);
            } else {
              controllerRef.current?.syncRosterDuringMatch(info.roster);
            }
          }
        }
        if (info.inMatch) {
          controllerRef.current?.syncRosterDuringMatch(info.roster);
        }
      },
      onPacket: (pkt) => {
        controllerRef.current?.handleRemotePacket(pkt);
      },
      onChat: (msg) => {
        setChatMessages((prev) => [...prev.slice(-39), msg]);
      },
      onMatchStart: (cfg, roster, timeRem, turfSnap, palette) => {
        setConnectModalOpen(false);
        setChatMessages(net.chatHistory.slice(-20));
        recordedMatchFlagRef.current = false;
        setCareerDelta(null);
        const skipCd = skipNextCountdownRef.current;
        skipNextCountdownRef.current = false;
        controllerRef.current?.startMatch(
          net.localPeerId,
          cfg.stageId,
          roster,
          cfg.durationSec,
          timeRem,
          turfSnap,
          skipCd,
          palette,
          cfg.cpuLevel ?? 'normal',
        );
      },
      onError: (msg) => {
        setErrorText(msg);
      },
    });
    net.localWeapon = initialLoadoutRef.current.weapon;
    net.localSpecialWeapon = initialLoadoutRef.current.specialWeapon;
    net.localGear = initialLoadoutRef.current.gear;
    networkRef.current = net;

    const ctrl = new SceneController(
      mount,
      net,
      (snapshot) => setHud(snapshot),
      (nextPhase) => {
        phaseRef.current = nextPhase;
        setPhase(nextPhase);
      },
      (msg) => setAiError(msg),
      (data) => setReplayData(data),
      (snap) => setReplaySnapshot(snap),
    );
    ctrl.setControlSettings(loadControlSettings());
    controllerRef.current = ctrl;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const st = (params.get('stage') as StageId) || 'chuo_courtyard';
      const wp = (params.get('weapon') as WeaponId) || initialLoadoutRef.current.weapon;
      const sp = (params.get('special') as SpecialWeaponId) || initialLoadoutRef.current.specialWeapon;
      const gr = (params.get('gear') as GearId) || initialLoadoutRef.current.gear;
      if (sp === 'ink_nova' || sp === 'dash_armor' || sp === 'triple_splash') {
        net.localSpecialWeapon = sp;
        setSelectedSpecialWeapon(sp);
      }
      if (gr === 'turbo_sneakers' || gr === 'ink_tank_pro' || gr === 'cushion_guard' || gr === 'bomber_pouch') {
        net.localGear = gr;
        setSelectedGear(gr);
      }
      const cpusParam = params.get('cpus');
      const cpuCnt = cpusParam !== null ? Math.max(0, Math.min(7, Number(cpusParam) || 0)) : 3;
      const durParam = params.get('duration');
      const durSec = durParam !== null ? Math.max(3, Math.min(300, Number(durParam) || 90)) : 90;
      const lvlParam = params.get('cpuLevel') as CpuLevel | null;
      const cpuLvl: CpuLevel =
        lvlParam === 'easy' || lvlParam === 'normal' || lvlParam === 'hard' ? lvlParam : 'normal';
      skipNextCountdownRef.current = true;
      net.startSolo('プレイヤー', st, wp, durSec, cpuCnt, cpuLvl);
    }

    return () => {
      ctrl.dispose();
      net.disconnect();
      controllerRef.current = null;
      networkRef.current = null;
    };
  }, []);

  const handleUpdateControls = useCallback((next: ControlSettings) => {
    setControls(next);
    saveControlSettings(next);
    controllerRef.current?.setControlSettings(next);
  }, []);

  const handleUpdateAvatar = useCallback((next: AvatarCustomization) => {
    setAvatar(next);
    saveAvatarCustomization(next);
    networkRef.current?.setLocalAvatar(next);
    controllerRef.current?.setLocalAvatar(next);
  }, []);

  const handleSelectTitle = useCallback((titleId: string) => {
    setCareerStats((prev) => {
      const next = { ...prev, equippedTitleId: titleId };
      saveCareerStats(next);
      return next;
    });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement instanceof HTMLInputElement) return;
      if (e.code === 'KeyM') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleMute]);

  useEffect(() => {
    if (phase === 'playing') {
      recordedMatchFlagRef.current = false;
      return;
    }
    if (
      phase === 'gameover' &&
      hud.phase === 'gameover' &&
      hud.winner !== null &&
      !recordedMatchFlagRef.current
    ) {
      recordedMatchFlagRef.current = true;
      const localId = lobbyState.localPeerId || 'local';
      const { mvpId } = computeMatchAwards(hud.scoreboard, hud.winner);
      const outcomeResult =
        hud.winner === 'draw' ? 'draw' : hud.winner === hud.localTeam ? 'win' : 'loss';
      const prevRank = getRankInfoForXp(careerStats.xp);
      const { next, xpEarned } = recordMatchCareerStats(careerStats, {
        result: outcomeResult,
        paintedCells: hud.localPaintedCells,
        splats: hud.localSplats,
        isMvp: mvpId === localId,
      });
      const nextRank = getRankInfoForXp(next.xp);
      setCareerStats(next);
      saveCareerStats(next);
      setCareerDelta({
        xpEarned,
        prevLevel: prevRank.level,
        newLevel: nextRank.level,
        totalXp: next.xp,
      });
    }
  }, [
    phase,
    hud.phase,
    hud.winner,
    hud.scoreboard,
    hud.localTeam,
    hud.localPaintedCells,
    hud.localSplats,
    lobbyState.localPeerId,
    careerStats,
  ]);

  const handleSoloPractice = useCallback(() => {
    setErrorText(null);
    setStatusText('');
    setChatMessages([]);
    setConnectModalOpen(false);
    networkRef.current?.enterSoloLobby(playerName, selectedWeapon);
  }, [playerName, selectedWeapon]);

  const handleQuickPlay = useCallback(() => {
    setErrorText(null);
    setStatusText('クイックプレイに接続中...');
    setChatMessages([]);
    setLobbyState((prev) => ({ ...prev, connected: false, mode: 'quickplay' }));
    setConnectModalOpen(true);
    networkRef.current?.joinQuickPlay(playerName, selectedWeapon);
  }, [playerName, selectedWeapon]);

  const handleOpenRoomModal = useCallback(() => {
    setErrorText(null);
    setStatusText('');
    setChatMessages([]);
    setLobbyState((prev) => ({ ...prev, connected: false, mode: 'private' }));
    setConnectModalOpen(true);
  }, []);

  const handleSelectWeapon = useCallback(
    (weapon: WeaponId) => {
      setSelectedWeapon(weapon);
      saveLoadoutPreferences({
        weapon,
        specialWeapon: selectedSpecialWeapon,
        gear: selectedGear,
      });
      networkRef.current?.setLocalWeapon(weapon);
      const selfMember = lobbyState.roster.find((m) => m.id === lobbyState.localPeerId);
      controllerRef.current?.updateShowcaseWeapon(weapon, selfMember?.team ?? 'orange');
    },
    [lobbyState.roster, lobbyState.localPeerId, selectedSpecialWeapon, selectedGear],
  );

  const handleSelectSpecialWeapon = useCallback(
    (specialWeapon: SpecialWeaponId) => {
      setSelectedSpecialWeapon(specialWeapon);
      saveLoadoutPreferences({
        weapon: selectedWeapon,
        specialWeapon,
        gear: selectedGear,
      });
      networkRef.current?.setLocalLoadout(specialWeapon, selectedGear);
    },
    [selectedWeapon, selectedGear],
  );

  const handleSelectGear = useCallback(
    (gear: GearId) => {
      setSelectedGear(gear);
      saveLoadoutPreferences({
        weapon: selectedWeapon,
        specialWeapon: selectedSpecialWeapon,
        gear,
      });
      networkRef.current?.setLocalLoadout(selectedSpecialWeapon, gear);
    },
    [selectedWeapon, selectedSpecialWeapon],
  );

  const handleToggleReady = useCallback(() => {
    const selfMember = lobbyState.roster.find((m) => m.id === lobbyState.localPeerId);
    const nextReady = !selfMember?.ready;
    networkRef.current?.setLocalReady(nextReady);
  }, [lobbyState.roster, lobbyState.localPeerId]);

  const handleUpdateConfig = useCallback((partial: Partial<MatchConfig>) => {
    networkRef.current?.updateConfig(partial);
  }, []);

  const handleStartMatch = useCallback(() => {
    networkRef.current?.startOnlineMatch();
  }, []);

  const handleBackToTitle = useCallback(() => {
    networkRef.current?.disconnect();
    setConnectModalOpen(false);
    setChatMessages([]);
    controllerRef.current?.enterTitle();
  }, []);

  const handlePlayAgain = useCallback(() => {
    const net = networkRef.current;
    if (!net) return;
    if (net.mode === 'solo' || net.isHost) {
      net.startOnlineMatch();
    }
  }, []);

  const localTeam =
    lobbyState.roster.find((m) => m.id === lobbyState.localPeerId)?.team ?? 'orange';

  return (
    <main data-state={phase} className="relative h-screen w-screen overflow-hidden">
      <div
        ref={mountRef}
        data-testid="game-canvas-container"
        className="fixed inset-0 h-full w-full"
      />

      {phase === 'title' && !connectModalOpen && (
        <TitleScreen
          playerName={playerName}
          avatar={avatar}
          careerStats={careerStats}
          muted={muted}
          onToggleMute={toggleMute}
          onChangeName={setPlayerName}
          onChangeAvatar={handleUpdateAvatar}
          onQuickPlay={handleQuickPlay}
          onOpenRoomModal={handleOpenRoomModal}
          onSoloPractice={handleSoloPractice}
          onOpenControls={() => setControlsModalOpen(true)}
          onOpenMyPage={() => setMyPageOpen(true)}
        />
      )}

      {connectModalOpen && (
        <LobbyModal
          mode={lobbyState.mode}
          statusText={statusText}
          errorText={errorText}
          onCreatePrivate={() => {
            setErrorText(null);
            networkRef.current?.createPrivateRoom(playerName, selectedWeapon);
          }}
          onJoinPrivate={(code) => {
            setErrorText(null);
            networkRef.current?.joinPrivateRoom(code, playerName, selectedWeapon);
          }}
          onClose={() => {
            networkRef.current?.disconnect();
            setConnectModalOpen(false);
          }}
        />
      )}

      {phase === 'weapon_select' && (
        <WeaponSelectScreen
          mode={lobbyState.mode}
          roomCode={lobbyState.roomCode}
          localPeerId={lobbyState.localPeerId}
          localWeapon={selectedWeapon}
          localSpecialWeapon={selectedSpecialWeapon}
          localGear={selectedGear}
          localTeam={localTeam}
          teamPalette={lobbyState.teamPalette}
          roster={lobbyState.roster}
          statusText={statusText}
          controls={controls}
          muted={muted}
          onToggleMute={toggleMute}
          onSelectWeapon={handleSelectWeapon}
          onSelectSpecial={handleSelectSpecialWeapon}
          onSelectGear={handleSelectGear}
          onToggleReady={handleToggleReady}
          onOpenControls={() => setControlsModalOpen(true)}
          onBack={handleBackToTitle}
        />
      )}

      {phase === 'host_setup' && (
        <HostSetupScreen
          mode={lobbyState.mode}
          roomCode={lobbyState.roomCode}
          config={lobbyState.config}
          roster={lobbyState.roster}
          teamPalette={lobbyState.teamPalette}
          chatMessages={chatMessages}
          muted={muted}
          onToggleMute={toggleMute}
          onUpdateConfig={handleUpdateConfig}
          onStartMatch={handleStartMatch}
          onBackToWeaponSelect={() => networkRef.current?.setLocalReady(false)}
          onBackToTitle={handleBackToTitle}
          onSendChat={(text) => networkRef.current?.sendChat(text)}
        />
      )}

      {phase === 'waiting_room' && (
        <WaitingRoomOverlay
          hud={hud}
          mode={lobbyState.mode}
          roomCode={lobbyState.roomCode}
          config={lobbyState.config}
          controls={controls}
          chatMessages={chatMessages}
          muted={muted}
          onToggleMute={toggleMute}
          onBackToWeaponSelect={() => networkRef.current?.setLocalReady(false)}
          onBackToTitle={handleBackToTitle}
          onSendChat={(text) => networkRef.current?.sendChat(text)}
          onJoystick={(x, y) => controllerRef.current?.setVirtualJoystick(x, y)}
          onTouchShoot={(held) => controllerRef.current?.setTouchShoot(held)}
          onTouchSubmerge={(held) => controllerRef.current?.setTouchSubmerge(held)}
          onTriggerJump={() => controllerRef.current?.triggerJump()}
          onTriggerBomb={() => controllerRef.current?.triggerBomb()}
        />
      )}

      {(phase === 'playing' || phase === 'paused') && (
        <GameHud
          hud={hud}
          controls={controls}
          aiError={aiError}
          onDismissAiError={() => setAiError(null)}
          chatMessages={chatMessages}
          muted={muted}
          onToggleMute={toggleMute}
          onPause={() => controllerRef.current?.setPhase('paused')}
          onSendChat={(text) => networkRef.current?.sendChat(text)}
          onJoystick={(x, y) => controllerRef.current?.setVirtualJoystick(x, y)}
          onTouchShoot={(held) => controllerRef.current?.setTouchShoot(held)}
          onTouchSubmerge={(held) => controllerRef.current?.setTouchSubmerge(held)}
          onTriggerJump={() => controllerRef.current?.triggerJump()}
          onTriggerBomb={() => controllerRef.current?.triggerBomb()}
          onTriggerSpecial={() => controllerRef.current?.triggerSpecial()}
          onTriggerWeaponAction={() => controllerRef.current?.triggerWeaponAction()}
          onTriggerQuickPing={(label) => controllerRef.current?.triggerQuickPing(label)}
          onTriggerNice={() => controllerRef.current?.triggerNice()}
          onDrawMinimap={(ctx, w, h) => controllerRef.current?.renderMinimapToCanvas(ctx, w, h)}
        />
      )}

      {phase === 'paused' && (
        <PauseModal
          onResume={() => {
            controllerRef.current?.setPhase('playing');
            controllerRef.current?.requestPointerLock();
          }}
          onRestart={handlePlayAgain}
          onOpenControls={() => setControlsModalOpen(true)}
          onTitle={handleBackToTitle}
        />
      )}

      {phase === 'gameover' && (
        <ResultModal
          hud={hud}
          isHost={lobbyState.isHost || lobbyState.mode === 'solo'}
          hasReplay={Boolean(replayData)}
          careerStats={careerStats}
          careerDelta={careerDelta}
          onOpenReplay={() => {
            if (replayData) {
              controllerRef.current?.enterReplay(replayData);
            }
          }}
          onPlayAgain={handlePlayAgain}
          onTitle={handleBackToTitle}
        />
      )}

      {phase === 'replay' && replayData && (
        <ReplayOverlay
          data={replayData}
          snapshot={replaySnapshot}
          controller={controllerRef.current}
          muted={muted}
          onToggleMute={toggleMute}
          onExit={() => controllerRef.current?.exitReplay()}
        />
      )}

      {controlsModalOpen && (
        <ControlsModal
          settings={controls}
          onChange={handleUpdateControls}
          onClose={() => setControlsModalOpen(false)}
        />
      )}

      {myPageOpen && (
        <MyPageModal
          playerName={playerName}
          careerStats={careerStats}
          onSelectTitle={handleSelectTitle}
          onClose={() => setMyPageOpen(false)}
        />
      )}
    </main>
  );
}

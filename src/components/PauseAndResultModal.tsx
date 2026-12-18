import { useEffect, useState } from 'react';
import { Award, Crosshair, Crown, Film, Paintbrush, Trophy } from 'lucide-react';
import { computeMatchAwards, getRankInfoForXp } from '../game/rules';
import type { CareerStats, HudSnapshot } from '../game/types';
import { getWeaponSpec } from '../game/weapons';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenControls: () => void;
  onTitle: () => void;
}

export function PauseModal({ onResume, onRestart, onOpenControls, onTitle }: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(16, 32, 51, 0.65)' }}
    >
      <div
        className="w-full max-w-sm rounded-2xl border-4 border-[#102033] p-6 text-center shadow-[0_10px_0_#102033]"
        style={{ backgroundColor: '#fffdf7' }}
      >
        <h2 className="text-2xl font-black text-[#102033] mb-5">ポーズ中</h2>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-[#ff5a1f] px-4 py-3 text-base font-black text-white shadow-[0_4px_0_#102033]"
          >
            ゲーム再開
          </button>
          <button
            type="button"
            data-open-controls="true"
            onClick={onOpenControls}
            className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-[#00b4d8] px-4 py-3 text-base font-black text-white shadow-[0_4px_0_#102033]"
          >
            操作・描画軽量化設定
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-[#ffb703] px-4 py-3 text-base font-black text-[#102033] shadow-[0_4px_0_#102033]"
          >
            最初からやり直す
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-white px-4 py-3 text-base font-black text-[#102033] shadow-[0_4px_0_#102033]"
          >
            タイトルへ戻る
          </button>
        </div>
      </div>
    </div>
  );
}

export interface CareerMatchDelta {
  xpEarned: number;
  prevLevel: number;
  newLevel: number;
  totalXp: number;
}

interface ResultModalProps {
  hud: HudSnapshot;
  isHost: boolean;
  hasReplay?: boolean;
  careerStats?: CareerStats;
  careerDelta?: CareerMatchDelta | null;
  onOpenReplay?: () => void;
  onPlayAgain: () => void;
  onTitle: () => void;
}

export function ResultModal({
  hud,
  isHost,
  hasReplay = false,
  careerStats,
  careerDelta,
  onOpenReplay,
  onPlayAgain,
  onTitle,
}: ResultModalProps) {
  const won = hud.winner === hud.localTeam;
  const draw = hud.winner === 'draw';
  const total = Math.max(0.1, hud.orangePct + hud.cyanPct);
  const targetOrangeRatio = (hud.orangePct / total) * 100;
  const palette = hud.teamPalette;
  const [barRevealed, setBarRevealed] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setBarRevealed(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  const manyPlayers = hud.scoreboard.length > 4;
  const { mvpId, awards } = computeMatchAwards(hud.scoreboard, hud.winner);
  const rankInfo = getRankInfoForXp(careerDelta?.totalXp ?? careerStats?.xp ?? 0);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(16, 32, 51, 0.68)' }}
    >
      <div
        data-testid="result-modal"
        className={`w-full ${manyPlayers ? 'max-w-2xl' : 'max-w-lg'} max-h-[92vh] overflow-y-auto rounded-2xl border-4 border-[#102033] p-5 sm:p-6 shadow-[0_10px_0_#102033]`}
        style={{ backgroundColor: '#fffdf7' }}
      >
        <div className="text-center mb-4">
          <div
            className="font-pop-display inline-block rounded-xl border-3 border-[#102033] px-5 py-1 text-sm font-black tracking-widest text-white mb-2"
            style={{ backgroundColor: draw ? '#64748b' : palette[hud.localTeam].hex }}
          >
            FINISH! · ジャッジ発表
          </div>
          <h2 className="font-pop-display text-3xl font-black text-[#102033]">
            {draw ? '引き分け！' : won ? 'WIN! 勝利！' : 'LOSE... 敗北'}
          </h2>
          <p className="text-xs font-extrabold text-[#102033]/70 mt-1">{hud.stageName}</p>
        </div>

        {/* Animated Splatoon-style Judge Bar */}
        <div className="rounded-xl border-3 border-[#102033] bg-[#102033] p-2.5 mb-3.5">
          <div className="flex justify-between px-1 pb-1.5 text-sm font-black text-white tabular-nums">
            <span style={{ color: palette.orange.lightHex }}>
              {palette.orange.shortLabel} {hud.orangePct.toFixed(1)}%
            </span>
            <span style={{ color: palette.cyan.lightHex }}>
              {hud.cyanPct.toFixed(1)}% {palette.cyan.shortLabel}
            </span>
          </div>
          <div className="flex h-6 overflow-hidden rounded-lg bg-[#24344d]">
            <div
              className="h-full transition-all duration-700 ease-out"
              style={{
                width: `${barRevealed ? targetOrangeRatio : 50}%`,
                backgroundColor: palette.orange.hex,
              }}
            />
            <div
              className="h-full transition-all duration-700 ease-out"
              style={{
                width: `${barRevealed ? 100 - targetOrangeRatio : 50}%`,
                backgroundColor: palette.cyan.hex,
              }}
            />
          </div>
        </div>

        {/* Match MVP & Special Awards */}
        {awards.length > 0 && (
          <div
            data-testid="match-awards-strip"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3.5"
          >
            {awards.map((award) => (
              <div
                key={`${award.badge}-${award.playerId}`}
                className="flex items-center gap-2 rounded-xl border-2 border-[#102033] px-2.5 py-2"
                style={{
                  backgroundColor: award.badge === 'mvp' ? '#fff3d6' : '#ffffff',
                }}
              >
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#102033] text-white"
                  style={{ backgroundColor: palette[award.team].hex }}
                >
                  {award.badge === 'mvp' ? (
                    <Crown className="w-4 h-4 text-[#ffe066]" />
                  ) : award.badge === 'paint' ? (
                    <Paintbrush className="w-3.5 h-3.5" />
                  ) : award.badge === 'splat' ? (
                    <Crosshair className="w-3.5 h-3.5" />
                  ) : (
                    <Award className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-black text-[#ff5a1f] leading-tight">
                    {award.title}
                  </div>
                  <div className="text-xs font-black text-[#102033] truncate">
                    {award.playerName}
                  </div>
                  <div className="text-[10px] font-bold text-[#102033]/70 tabular-nums">
                    {award.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Scoreboard */}
        <div className={`${manyPlayers ? 'grid grid-cols-1 sm:grid-cols-2 gap-2' : 'space-y-1.5'} mb-3.5`}>
          {hud.scoreboard.map((row) => {
            const isMvp = row.id === mvpId;
            return (
              <div
                key={row.id}
                className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-sm font-bold text-[#102033] ${
                  isMvp ? 'border-[#ffb703] ring-2 ring-[#ffb703]' : 'border-[#102033]'
                }`}
                style={{
                  backgroundColor: palette[row.team].tintRgba,
                }}
              >
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-3 w-3 rounded-sm border border-[#102033] shrink-0"
                      style={{ backgroundColor: palette[row.team].hex }}
                    />
                    <span className="font-black truncate">{row.name}</span>
                    {isMvp && (
                      <span
                        data-testid="scoreboard-mvp-badge"
                        className="inline-flex items-center gap-0.5 rounded-md border border-[#102033] bg-[#ffb703] px-1.5 py-0.5 text-[9px] font-black text-[#102033] shrink-0"
                      >
                        <Crown className="w-2.5 h-2.5" />
                        MVP
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-[#102033]/65 pl-4.5 truncate">
                    {getWeaponSpec(row.weapon).name}
                  </span>
                </div>
                <div className="flex gap-3 tabular-nums font-black text-xs shrink-0">
                  <span>塗り {row.paintedCells}pt</span>
                  <span>撃破 {row.splats}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Career Rank & XP Progress */}
        {careerDelta && (
          <div
            data-testid="result-xp-card"
            className="mb-4 rounded-xl border-2 border-[#102033] bg-[#eef7fb] px-3.5 py-2.5"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <Trophy className="w-4 h-4 text-[#ff5a1f] shrink-0" />
                <span className="text-xs font-black text-[#102033] truncate tabular-nums">
                  Lv.{rankInfo.level} {rankInfo.title}
                </span>
                {careerDelta.newLevel > careerDelta.prevLevel && (
                  <span className="rounded bg-[#ff5a1f] px-1.5 py-0.5 text-[10px] font-black text-white">
                    RANK UP!
                  </span>
                )}
              </div>
              <span className="text-xs font-black text-[#007799] tabular-nums shrink-0">
                +{careerDelta.xpEarned} XP
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white border border-[#102033]/30">
              <div
                className="h-full bg-[#00b4d8] transition-all duration-500"
                style={{ width: `${Math.round(rankInfo.progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {hasReplay && onOpenReplay && (
            <button
              type="button"
              data-open-replay="true"
              onClick={onOpenReplay}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-3 border-[#102033] bg-[#00b4d8] px-4 py-3 text-base font-black text-white shadow-[0_4px_0_#102033] hover:bg-[#19c4e6]"
            >
              <Film className="w-5 h-5" />
              <span>リプレイを見る・MP4保存</span>
            </button>
          )}

          <div className="flex gap-3">
            {isHost && (
              <button
                type="button"
                data-start="true"
                onClick={onPlayAgain}
                className="flex-1 cursor-pointer rounded-xl border-3 border-[#102033] bg-[#ffb703] px-4 py-3 text-base font-black text-[#102033] shadow-[0_4px_0_#102033]"
              >
                もう一度遊ぶ
              </button>
            )}
            <button
              type="button"
              onClick={onTitle}
              className="flex-1 cursor-pointer rounded-xl border-3 border-[#102033] bg-white px-4 py-3 text-base font-black text-[#102033] shadow-[0_4px_0_#102033]"
            >
              タイトルへ戻る
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

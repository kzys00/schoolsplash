import { Award, Check, Crosshair, Crown, Flame, Lock, Paintbrush, Swords, Trophy, X } from 'lucide-react';
import {
  formatPaintedAreaSqm,
  getAchievementProgressList,
  getPlayerTitleOptions,
  getRankInfoForXp,
  resolveEquippedPlayerTitle,
} from '../game/rules';
import type { AchievementSpec, CareerStats } from '../game/types';

interface MyPageModalProps {
  playerName: string;
  careerStats: CareerStats;
  onSelectTitle: (titleId: string) => void;
  onClose: () => void;
}

function AchievementIcon({ icon, unlocked }: { icon: AchievementSpec['icon']; unlocked: boolean }) {
  const cls = `w-5 h-5 shrink-0 ${unlocked ? 'text-[#102033]' : 'text-[#102033]/50'}`;
  if (icon === 'trophy') return <Trophy className={cls} />;
  if (icon === 'paintbrush') return <Paintbrush className={cls} />;
  if (icon === 'crosshair') return <Crosshair className={cls} />;
  if (icon === 'flame') return <Flame className={cls} />;
  if (icon === 'crown') return <Crown className={cls} />;
  return <Swords className={cls} />;
}

export function MyPageModal({
  playerName,
  careerStats,
  onSelectTitle,
  onClose,
}: MyPageModalProps) {
  const rankInfo = getRankInfoForXp(careerStats.xp);
  const equippedTitle = resolveEquippedPlayerTitle(careerStats);
  const titleOptions = getPlayerTitleOptions(careerStats);
  const achievements = getAchievementProgressList(careerStats);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const winRate =
    careerStats.matchesPlayed > 0
      ? Math.round((careerStats.wins / careerStats.matchesPlayed) * 100)
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mypage-modal-title"
      data-testid="mypage-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-4 border-[#102033] shadow-[0_12px_0_#102033]"
        style={{ backgroundColor: 'rgba(255, 252, 244, 0.99)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-4 border-[#102033] bg-[#ffb703] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="w-6 h-6 text-[#102033] shrink-0" />
            <div className="min-w-0">
              <h2
                id="mypage-modal-title"
                className="text-lg sm:text-xl font-black text-[#102033] truncate"
              >
                マイページ・称号＆実績
              </h2>
              <p className="text-[11px] font-extrabold text-[#102033]/80 truncate">
                累計戦績と獲得した称号をチェック！
              </p>
            </div>
          </div>
          <button
            type="button"
            data-close-mypage="true"
            onClick={onClose}
            aria-label="マイページを閉じる"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#102033] bg-white text-[#102033] shadow-[0_2px_0_#102033] hover:bg-slate-100 active:translate-y-0.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Player Identity & Rank Card */}
          <section className="rounded-2xl border-3 border-[#102033] bg-[#eef7fb] p-4 shadow-[0_4px_0_#102033]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#102033] bg-[#ff5a1f] px-2.5 py-0.5 text-xs font-black text-white">
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span>{equippedTitle.label}</span>
                  </span>
                  <span className="text-lg sm:text-xl font-black text-[#102033] truncate">
                    {playerName || 'プレイヤー'}
                  </span>
                </div>
                <div className="text-xs font-extrabold text-[#007799] tabular-nums">
                  Lv.{rankInfo.level} {rankInfo.title} ・ 実績解除 {unlockedCount}/{achievements.length}
                </div>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-[11px] font-extrabold text-[#102033]/70">次のランクまで</div>
                <div className="text-sm font-black text-[#102033]">
                  XP {rankInfo.currentLevelXp} / {rankInfo.nextLevelXp}
                </div>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#102033] bg-white mb-4">
              <div
                className="h-full bg-[#00b4d8] transition-all duration-300"
                style={{ width: `${Math.round(rankInfo.progress * 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center tabular-nums">
              <div className="rounded-xl border-2 border-[#102033]/25 bg-white px-3 py-2">
                <div className="text-[10px] font-extrabold text-[#102033]/65">バトル数 / 勝利</div>
                <div className="text-sm sm:text-base font-black text-[#102033]">
                  {careerStats.matchesPlayed}戦 / {careerStats.wins}勝 ({winRate}%)
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#102033]/25 bg-white px-3 py-2">
                <div className="text-[10px] font-extrabold text-[#102033]/65">累計インク塗り面積</div>
                <div className="text-sm sm:text-base font-black text-[#ff5a1f]">
                  {careerStats.totalPaintedCells.toLocaleString()}pt
                  <span className="ml-1 inline-block whitespace-nowrap text-[11px] font-extrabold text-[#102033]/70">
                    ({formatPaintedAreaSqm(careerStats.totalPaintedCells)})
                  </span>
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#102033]/25 bg-white px-3 py-2 col-span-2 sm:col-span-1">
                <div className="text-[10px] font-extrabold text-[#102033]/65">撃破 / 最高連勝</div>
                <div className="text-sm sm:text-base font-black text-[#007799]">
                  {careerStats.totalSplats}撃破 / {careerStats.bestWinStreak}連勝
                </div>
              </div>
            </div>
          </section>

          {/* Selectable Player Titles */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="flex items-center gap-1.5 text-sm sm:text-base font-black text-[#102033]">
                <Crown className="w-4 h-4 text-[#ff5a1f]" />
                <span>称号セレクト</span>
              </h3>
              <span className="text-xs font-extrabold text-[#102033]/70 tabular-nums">
                獲得済み {titleOptions.filter((t) => t.unlocked).length} / {titleOptions.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {titleOptions.map((opt) => {
                const isEquipped = equippedTitle.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!opt.unlocked}
                    aria-pressed={isEquipped}
                    data-title-option={opt.id}
                    onClick={() => {
                      if (opt.unlocked) onSelectTitle(opt.id);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 border-[#102033] px-3 py-2 text-left transition-colors ${
                      !opt.unlocked
                        ? 'cursor-not-allowed bg-slate-100 text-[#102033]/45'
                        : isEquipped
                          ? 'cursor-pointer bg-[#ff5a1f] text-white shadow-[0_3px_0_#102033]'
                          : 'cursor-pointer bg-white text-[#102033] hover:bg-[#fff3d6]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{opt.label}</div>
                      <div
                        className={`text-[10px] font-bold truncate ${
                          isEquipped ? 'text-white/90' : 'text-[#102033]/65'
                        }`}
                      >
                        {opt.requirement}
                      </div>
                    </div>
                    <span className="shrink-0">
                      {!opt.unlocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : isEquipped ? (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-black text-[#102033]">
                          <Check className="w-3 h-3 text-[#ff5a1f]" />
                          装備中
                        </span>
                      ) : (
                        <span className="rounded-md border border-[#102033]/30 bg-[#eef7fb] px-1.5 py-0.5 text-[10px] font-black text-[#102033]">
                          セット
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Achievements List */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="flex items-center gap-1.5 text-sm sm:text-base font-black text-[#102033]">
                <Trophy className="w-4 h-4 text-[#00b4d8]" />
                <span>アチーブメント（実績）</span>
              </h3>
              <span className="text-xs font-extrabold text-[#102033]/70 tabular-nums">
                達成 {unlockedCount} / {achievements.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {achievements.map(({ spec, current, unlocked, progress }) => {
                const shownCurrent = Math.min(current, spec.target);
                return (
                  <div
                    key={spec.id}
                    data-achievement-id={spec.id}
                    className={`rounded-2xl border-2 border-[#102033] p-3 ${
                      unlocked
                        ? 'bg-[#fff8e1] shadow-[0_3px_0_#102033]'
                        : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#102033] ${
                            unlocked ? 'bg-[#ffb703]' : 'bg-slate-100'
                          }`}
                        >
                          <AchievementIcon icon={spec.icon} unlocked={unlocked} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-black text-[#102033] truncate">
                            {spec.name}
                          </div>
                          <div className="text-[11px] font-bold text-[#102033]/70">
                            {spec.description}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-lg border border-[#102033] px-2 py-0.5 text-[10px] font-black ${
                          unlocked
                            ? 'bg-[#10b981] text-white'
                            : 'bg-slate-100 text-[#102033]/65'
                        }`}
                      >
                        {unlocked ? '達成！' : '未達成'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-[#102033]/75 mb-1 tabular-nums">
                      <span>報酬称号: {spec.rewardTitle}</span>
                      <span>
                        {shownCurrent.toLocaleString()} / {spec.target.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full border border-[#102033]/40 bg-slate-100">
                      <div
                        className={`h-full transition-all duration-300 ${
                          unlocked ? 'bg-[#10b981]' : 'bg-[#00b4d8]'
                        }`}
                        style={{ width: `${Math.round(progress * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t-4 border-[#102033] bg-[#fffcf4] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border-2 border-[#102033] bg-[#102033] px-6 py-2 text-sm font-black text-white shadow-[0_3px_0_#00b4d8] hover:bg-[#1e324d] active:translate-y-0.5"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}

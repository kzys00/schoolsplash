import { useEffect, useState } from 'react';
import { Award, Crown, Palette, RotateCcw, SlidersHorizontal, Sparkles, Swords, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  ACHIEVEMENT_LIST,
  AVATAR_EYEWEAR_OPTIONS,
  AVATAR_HAIR_OPTIONS,
  AVATAR_INK_STYLE_OPTIONS,
  AVATAR_OUTFIT_OPTIONS,
  AVATAR_SKIN_OPTIONS,
  DEFAULT_AVATAR_CUSTOMIZATION,
  formatPaintedAreaSqm,
  getAchievementProgressList,
  getAvatarOptionColors,
  getInkStyleSpec,
  getRankInfoForXp,
  resolveEquippedPlayerTitle,
} from '../game/rules';
import type { AvatarCustomization, CareerStats, InkStyleId } from '../game/types';

interface TitleScreenProps {
  playerName: string;
  avatar: AvatarCustomization;
  careerStats: CareerStats;
  muted: boolean;
  onToggleMute: () => void;
  onChangeName: (name: string) => void;
  onChangeAvatar: (next: AvatarCustomization) => void;
  onQuickPlay: () => void;
  onOpenRoomModal: () => void;
  onSoloPractice: () => void;
  onOpenControls: () => void;
  onOpenMyPage: () => void;
}

function InkStyleIcon({ styleId }: { styleId: InkStyleId }) {
  if (styleId === 'glitter') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="#ff7b29" stroke="#102033" strokeWidth="2" />
        <path d="M12 5.5 L13.4 9.6 L17.5 11 L13.4 12.4 L12 16.5 L10.6 12.4 L6.5 11 L10.6 9.6 Z" fill="#fff8b8" />
        <circle cx="16.5" cy="16" r="1.4" fill="#ffffff" />
      </svg>
    );
  }
  if (styleId === 'neon') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="#102033" stroke="#00d2ff" strokeWidth="2.5" />
        <circle cx="12" cy="12" r="5" fill="#00f0ff" />
        <circle cx="12" cy="12" r="2.2" fill="#ffffff" />
      </svg>
    );
  }
  if (styleId === 'bubble') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="#00b4d8" stroke="#102033" strokeWidth="2" />
        <circle cx="9" cy="10" r="2.6" fill="#e0f7ff" />
        <circle cx="15" cy="13.5" r="2.1" fill="#e0f7ff" />
        <circle cx="12.5" cy="7.5" r="1.3" fill="#ffffff" />
      </svg>
    );
  }
  if (styleId === 'metallic') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="ink-metal-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="8.5" fill="url(#ink-metal-grad)" stroke="#102033" strokeWidth="2" />
        <path d="M7.5 9.5 Q12 6 16.5 9.5" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12.5" r="8" fill="#ff5a1f" stroke="#102033" strokeWidth="2" />
      <circle cx="9.2" cy="9.5" r="2" fill="#ffd4bf" />
    </svg>
  );
}

export function TitleScreen({
  playerName,
  avatar,
  careerStats,
  muted,
  onToggleMute,
  onChangeName,
  onChangeAvatar,
  onQuickPlay,
  onOpenRoomModal,
  onSoloPractice,
  onOpenControls,
  onOpenMyPage,
}: TitleScreenProps) {
  const [activeTab, setActiveTab] = useState<'menu' | 'customize'>('menu');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Enter' && activeTab === 'menu') {
        e.preventDefault();
        onSoloPractice();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSoloPractice, activeTab]);

  const { skin, outfit } = getAvatarOptionColors(avatar);
  const inkSpec = getInkStyleSpec(avatar.inkStyle);
  const hairLabel = AVATAR_HAIR_OPTIONS.find((h) => h.id === avatar.hairStyle)?.label ?? 'キャップ';
  const eyeLabel = AVATAR_EYEWEAR_OPTIONS.find((e) => e.id === avatar.eyewear)?.label ?? 'バイザー';
  const rankInfo = getRankInfoForXp(careerStats.xp);
  const equippedTitle = resolveEquippedPlayerTitle(careerStats);
  const unlockedAchievementCount = getAchievementProgressList(careerStats).filter(
    (item) => item.unlocked,
  ).length;

  const updateAvatarField = <K extends keyof AvatarCustomization>(
    key: K,
    value: AvatarCustomization[K],
  ) => {
    onChangeAvatar({ ...avatar, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between sm:justify-start p-3.5 sm:p-8 pointer-events-none overflow-y-auto">
      {/* Top-left / Upper composition leaving right side (desktop) or upper-center (mobile) clear for 3D Avatar Showcase */}
      <div className="flex flex-col items-start w-full max-w-[460px] flex-1 sm:flex-initial justify-between sm:justify-start pointer-events-none">
        <svg
          viewBox="0 0 640 215"
          className="w-full max-w-[270px] sm:max-w-[470px] h-auto drop-shadow-[0_6px_0_rgba(16,32,51,0.35)] shrink-0 pointer-events-auto"
          aria-label="あおばキャンパス・スプラッシュ"
        >
          <path
            d="M44 92 C18 68, 38 28, 86 38 C118 14, 174 20, 198 44 C250 18, 326 24, 368 48 C416 20, 492 26, 536 52 C594 42, 624 88, 594 128 C614 166, 566 196, 512 182 C460 202, 388 194, 342 178 C286 202, 212 196, 168 176 C110 198, 46 184, 34 146 C14 126, 22 104, 44 92 Z"
            fill="#102033"
          />
          <circle cx="56" cy="54" r="16" fill="#ff5a1f" />
          <circle cx="584" cy="48" r="14" fill="#00b4d8" />
          <circle cx="606" cy="144" r="11" fill="#ffb703" />
          <circle cx="30" cy="158" r="10" fill="#00b4d8" />

          <rect x="66" y="34" width="250" height="32" rx="8" fill="#ffb703" stroke="#102033" strokeWidth="4" />
          <text
            x="191"
            y="56"
            textAnchor="middle"
            fill="#102033"
            fontSize="15"
            fontWeight="900"
            letterSpacing="1"
            style={{ fontFamily: '"Mochiy Pop One", sans-serif' }}
          >
            3D学園ナワバリバトル
          </text>

          <text
            x="320"
            y="112"
            textAnchor="middle"
            fill="#ffffff"
            stroke="#102033"
            strokeWidth="10"
            paintOrder="stroke fill"
            fontSize="41"
            fontWeight="900"
            style={{ fontFamily: '"Mochiy Pop One", sans-serif' }}
          >
            あおばキャンパス
          </text>
          <text
            x="320"
            y="168"
            textAnchor="middle"
            fill="#ff6b2b"
            stroke="#102033"
            strokeWidth="11"
            paintOrder="stroke fill"
            fontSize="56"
            fontWeight="900"
            style={{ fontFamily: '"Cherry Bomb One", "Mochiy Pop One", sans-serif' }}
          >
            スプラッシュ！
          </text>
          <rect x="115" y="177" width="410" height="8" rx="4" fill="#00b4d8" />
        </svg>

        {/* Menu & Customization Card */}
        <div
          className="mt-auto sm:mt-3 w-full rounded-2xl border-4 border-[#102033] p-3.5 sm:p-5 shadow-[0_8px_0_#102033] pointer-events-auto"
          style={{ backgroundColor: 'rgba(255, 252, 244, 0.96)' }}
        >
          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 gap-2 mb-3.5">
            <button
              type="button"
              aria-pressed={activeTab === 'menu'}
              onClick={() => setActiveTab('menu')}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#102033] px-3 py-2 text-xs sm:text-sm font-black transition-transform active:translate-y-0.5 ${
                activeTab === 'menu'
                  ? 'bg-[#102033] text-white shadow-[0_3px_0_#00b4d8]'
                  : 'bg-white text-[#102033] hover:bg-slate-100'
              }`}
            >
              <Swords className="w-4 h-4 shrink-0" />
              <span>対戦メニュー</span>
            </button>
            <button
              type="button"
              data-open-customize="true"
              aria-pressed={activeTab === 'customize'}
              onClick={() => setActiveTab('customize')}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#102033] px-3 py-2 text-xs sm:text-sm font-black transition-transform active:translate-y-0.5 ${
                activeTab === 'customize'
                  ? 'bg-[#ff5a1f] text-white shadow-[0_3px_0_#102033]'
                  : 'bg-[#fff3d6] text-[#102033] hover:bg-[#ffe7b3]'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>キャラ＆インク</span>
            </button>
          </div>

          {activeTab === 'menu' ? (
            <>
              <div className="mb-3">
                <label
                  htmlFor="player-name-input"
                  className="block text-xs font-extrabold tracking-wider text-[#102033] mb-1"
                >
                  プレイヤー名
                </label>
                <input
                  id="player-name-input"
                  type="text"
                  maxLength={12}
                  value={playerName}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder="プレイヤー"
                  className="w-full rounded-xl border-2 border-[#102033] bg-white px-3.5 py-2 text-base font-bold text-[#102033] focus:outline-none focus:ring-2 focus:ring-[#00b4d8]"
                />
              </div>

              {/* Compact Current Avatar & Ink Summary Button */}
              <button
                type="button"
                onClick={() => setActiveTab('customize')}
                aria-label="キャラクターとインクスタイルをカスタマイズ"
                className="mb-2.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-[#102033] bg-white px-3 py-2 text-left shadow-[0_2px_0_#102033] transition-colors hover:bg-[#fff9eb]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="inline-block w-6 h-6 rounded-lg border-2 border-[#102033] shrink-0"
                    style={{ backgroundColor: outfit.hex }}
                  />
                  <span
                    className="inline-block w-4 h-4 rounded-md border-2 border-[#102033] shrink-0 -ml-1.5"
                    style={{ backgroundColor: skin.hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-[#102033] truncate">
                      {hairLabel} · {eyeLabel} · {outfit.label}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#007799]">
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>インク: {inkSpec.label}</span>
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg border-2 border-[#102033] bg-[#ffb703] px-2.5 py-1 text-xs font-black text-[#102033]">
                  変更
                </span>
              </button>

              {/* Career Rank, Title & Achievements Card */}
              <div
                data-testid="career-summary-card"
                className="mb-3 rounded-xl border-2 border-[#102033] bg-[#eef7fb] px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span
                      data-testid="title-equipped-badge"
                      className="inline-flex items-center gap-1 rounded-md border border-[#102033] bg-[#ff5a1f] px-1.5 py-0.5 text-[10px] font-black text-white shrink-0"
                    >
                      <Crown className="w-3 h-3 shrink-0" />
                      <span>{equippedTitle.label}</span>
                    </span>
                    <div className="flex items-center gap-1 min-w-0">
                      <Trophy className="w-3.5 h-3.5 text-[#ff5a1f] shrink-0" />
                      <span className="text-xs font-black text-[#102033] truncate tabular-nums">
                        Lv.{rankInfo.level} {rankInfo.title}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-open-mypage="true"
                    onClick={onOpenMyPage}
                    aria-label="マイページを開く"
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-2 border-[#102033] bg-[#ffb703] px-2 py-0.5 text-[11px] font-black text-[#102033] shadow-[0_2px_0_#102033] hover:bg-[#ffc733] active:translate-y-0.5"
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>マイページ</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-1.5">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white border border-[#102033]/30">
                    <div
                      className="h-full bg-[#00b4d8] transition-all duration-300"
                      style={{ width: `${Math.round(rankInfo.progress * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-extrabold text-[#007799] tabular-nums shrink-0">
                    XP {rankInfo.currentLevelXp}/{rankInfo.nextLevelXp}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-black text-[#102033] tabular-nums">
                  <div className="rounded-lg bg-white/85 px-1.5 py-1 border border-[#102033]/15">
                    <div className="text-[9px] font-bold text-[#102033]/60">勝利 / 試合</div>
                    <div>
                      {careerStats.wins} / {careerStats.matchesPlayed}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/85 px-1.5 py-1 border border-[#102033]/15">
                    <div className="text-[9px] font-bold text-[#102033]/60">累計塗り面積</div>
                    <div className="leading-tight">
                      {careerStats.totalPaintedCells.toLocaleString()}pt
                    </div>
                    <div className="text-[9px] font-bold text-[#007799] leading-tight">
                      {formatPaintedAreaSqm(careerStats.totalPaintedCells)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/85 px-1.5 py-1 border border-[#102033]/15">
                    <div className="text-[9px] font-bold text-[#102033]/60">実績解除</div>
                    <div>
                      {unlockedAchievementCount} / {ACHIEVEMENT_LIST.length}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onQuickPlay}
                  className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-[#ff5a1f] px-5 py-2.5 sm:py-3 text-base sm:text-lg font-black text-white shadow-[0_4px_0_#102033] transition-transform active:translate-y-0.5 hover:bg-[#ff6d38]"
                >
                  クイックプレイ
                </button>

                <button
                  type="button"
                  onClick={onOpenRoomModal}
                  className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-[#00b4d8] px-5 py-2.5 sm:py-3 text-base sm:text-lg font-black text-white shadow-[0_4px_0_#102033] transition-transform active:translate-y-0.5 hover:bg-[#19c4e6]"
                >
                  ルーム作成・参加
                </button>

                <button
                  type="button"
                  data-start="true"
                  onClick={onSoloPractice}
                  className="w-full cursor-pointer rounded-xl border-3 border-[#102033] bg-[#ffb703] px-5 py-2.5 sm:py-3 text-base sm:text-lg font-black text-[#102033] shadow-[0_4px_0_#102033] transition-transform active:translate-y-0.5 hover:bg-[#ffc733]"
                >
                  ひとりで練習
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    data-open-controls="true"
                    onClick={onOpenControls}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#102033] bg-white px-3.5 py-2 text-xs sm:text-sm font-black text-[#102033] shadow-[0_3px_0_#102033] transition-transform active:translate-y-0.5 hover:bg-slate-100"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-[#007799]" />
                    <span>操作・描画設定</span>
                  </button>

                  <button
                    type="button"
                    data-mute-toggle="true"
                    aria-label={muted ? '音声ミュート解除' : '音声ミュート'}
                    onClick={onToggleMute}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#102033] bg-white px-3.5 py-2 text-xs sm:text-sm font-black text-[#102033] shadow-[0_3px_0_#102033] transition-transform active:translate-y-0.5 hover:bg-slate-100"
                    title="BGM / 効果音 (Mキー)"
                  >
                    {muted ? (
                      <VolumeX className="w-4 h-4 text-rose-500" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[#007799]" />
                    )}
                    <span>{muted ? 'OFF' : 'BGM'}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-2.5 max-h-[34vh] sm:max-h-[54vh] overflow-y-auto pr-1">
                {/* Hair & Headgear */}
                <div>
                  <div className="text-xs font-black text-[#102033] mb-1">
                    ヘアスタイル・帽子
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {AVATAR_HAIR_OPTIONS.map((opt) => {
                      const selected = avatar.hairStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => updateAvatarField('hairStyle', opt.id)}
                          className={`cursor-pointer whitespace-nowrap rounded-lg border-2 border-[#102033] px-1.5 py-1.5 text-xs font-black transition-colors ${
                            selected
                              ? 'bg-[#ffb703] text-[#102033] shadow-[0_2px_0_#102033]'
                              : 'bg-white text-[#102033] hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Eyewear & Skin Tone */}
                <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_0.8fr] gap-2.5">
                  <div>
                    <div className="text-xs font-black text-[#102033] mb-1">
                      アイウェア
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {AVATAR_EYEWEAR_OPTIONS.map((opt) => {
                        const selected = avatar.eyewear === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => updateAvatarField('eyewear', opt.id)}
                            className={`cursor-pointer whitespace-nowrap rounded-lg border-2 border-[#102033] px-1.5 py-1.5 text-[11px] font-black transition-colors ${
                              selected
                                ? 'bg-[#00b4d8] text-white shadow-[0_2px_0_#102033]'
                                : 'bg-white text-[#102033] hover:bg-slate-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-black text-[#102033] mb-1">
                      肌トーン ({skin.label})
                    </div>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {AVATAR_SKIN_OPTIONS.map((opt) => {
                        const selected = avatar.skinTone === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-label={`肌トーン: ${opt.label}`}
                            aria-pressed={selected}
                            onClick={() => updateAvatarField('skinTone', opt.id)}
                            className={`h-7 w-7 cursor-pointer rounded-lg border-2 border-[#102033] transition-transform ${
                              selected ? 'scale-110 ring-2 ring-[#ff5a1f]' : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: opt.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Outfit Colors */}
                <div>
                  <div className="text-xs font-black text-[#102033] mb-1">
                    制服・コーデカラー
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {AVATAR_OUTFIT_OPTIONS.map((opt) => {
                      const selected = avatar.outfitColor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => updateAvatarField('outfitColor', opt.id)}
                          className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#102033] px-2 py-1.5 text-[11px] font-black transition-colors ${
                            selected
                              ? 'bg-[#102033] text-white shadow-[0_2px_0_#00b4d8]'
                              : 'bg-white text-[#102033] hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-sm border border-white/80 shrink-0"
                            style={{ backgroundColor: opt.hex }}
                          />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ink Visual Styles */}
                <div>
                  <div className="text-xs font-black text-[#102033] mb-1">
                    インクビジュアルスタイル
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {AVATAR_INK_STYLE_OPTIONS.map((opt, idx) => {
                      const selected = avatar.inkStyle === opt.id;
                      const isLastOdd = idx === AVATAR_INK_STYLE_OPTIONS.length - 1;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => updateAvatarField('inkStyle', opt.id)}
                          className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border-2 border-[#102033] px-2 py-1.5 text-left transition-colors ${
                            isLastOdd ? 'sm:col-span-2' : ''
                          } ${
                            selected
                              ? 'bg-[#fff3d6] shadow-[0_2px_0_#102033]'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <InkStyleIcon styleId={opt.id} />
                            <div className="min-w-0">
                              <div className="text-xs font-black text-[#102033]">{opt.label}</div>
                              <div className="text-[10px] font-bold text-[#102033]/70 truncate">
                                {opt.desc}
                              </div>
                            </div>
                          </div>
                          {selected && (
                            <span className="shrink-0 rounded-md border border-[#102033] bg-[#ff5a1f] px-1.5 py-0.5 text-[10px] font-black text-white">
                              選択中
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-1 border-t-2 border-[#102033]/10">
                <button
                  type="button"
                  onClick={() => onChangeAvatar({ ...DEFAULT_AVATAR_CUSTOMIZATION })}
                  className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border-2 border-[#102033] bg-white px-3 py-2 text-xs font-black text-[#102033] shadow-[0_2px_0_#102033] hover:bg-slate-100"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>初期設定</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className="flex-1 cursor-pointer rounded-xl border-2 border-[#102033] bg-[#ffb703] px-4 py-2 text-xs sm:text-sm font-black text-[#102033] shadow-[0_3px_0_#102033] hover:bg-[#ffc733]"
                >
                  完了してメニューへ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


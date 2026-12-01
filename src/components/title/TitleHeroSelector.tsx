import { useRef, type KeyboardEvent } from 'react';
import { HERO_IDS, HERO_SPECS } from '../../engine/data';
import { getDifficultyProfile } from '../../engine/difficulty';
import type { CharacterId, DifficultyTier } from '../../engine/types';
import { TRANSLATIONS, type Language } from '../../i18n/translations';
import { HERO_THEME } from '../../utils/heroTheme';
import { HeroPortraitCanvas } from '../HeroPortraitCanvas';

export interface TitleHeroSelectorProps {
  lang: Language;
  selectedCharacter: CharacterId;
  selectedDifficultyTier: DifficultyTier;
  compactCards: boolean;
  onSelectCharacter: (id: CharacterId) => void;
}

export function TitleHeroSelector({
  lang,
  selectedCharacter,
  selectedDifficultyTier,
  compactCards,
  onSelectCharacter,
}: TitleHeroSelectorProps) {
  const t = TRANSLATIONS[lang];
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hpDelta = getDifficultyProfile(selectedDifficultyTier).heroMaxHpDelta;

  const handleRadioKeyDown = (index: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % HERO_IDS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + HERO_IDS.length) % HERO_IDS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = HERO_IDS.length - 1;
    }

    if (nextIndex === null) return;
    e.preventDefault();
    const nextId = HERO_IDS[nextIndex];
    onSelectCharacter(nextId);
    radioRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={t.selectHeroLabel}
      className={`grid gap-2 ${
        compactCards ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
      }`}
    >
      {HERO_IDS.map((charId, index) => {
        const isSelected = selectedCharacter === charId;
        const meta = t.characters[charId];
        const spec = HERO_SPECS[charId];
        const theme = HERO_THEME[charId];
        const effectiveMaxHp = spec.maxHp + hpDelta;

        return (
          <button
            key={charId}
            ref={(el) => {
              radioRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            data-testid={`select-character-${charId}`}
            onClick={() => onSelectCharacter(charId)}
            onKeyDown={(e) => handleRadioKeyDown(index, e)}
            className={`chrome-pill flex h-full items-center overflow-hidden rounded-xl ${
              compactCards ? 'gap-1.5 p-1.5' : 'gap-2.5 p-2.5 sm:p-3'
            } text-left transition-all cursor-pointer ${
              isSelected
                ? theme.titleCardSelectedClass
                : 'border-white/15 opacity-85 hover:opacity-100 hover:border-white/35'
            }`}
          >
            <HeroPortraitCanvas
              characterId={charId}
              active={isSelected}
              variant="title"
              compact={compactCards}
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5">
                <span
                  className={`font-display font-extrabold whitespace-nowrap shrink-0 ${
                    compactCards ? 'text-[11.5px] tracking-normal' : 'text-[13px] sm:text-sm tracking-wider'
                  } ${theme.codeTextClass}`}
                >
                  {meta.code}
                </span>
                <span
                  title={hpDelta > 0 ? `${spec.maxHp} + ${hpDelta} HP` : undefined}
                  className={`font-mono-tabular font-bold whitespace-nowrap shrink-0 ${
                    hpDelta > 0 ? 'text-emerald-300' : 'text-amber-200'
                  } ${compactCards ? 'text-[10.5px]' : 'text-[11.5px] sm:text-[12px]'}`}
                >
                  {effectiveMaxHp} HP · {spec.memoryCapacity} {t.sizeLabel.toUpperCase()}
                </span>
              </div>
              <div
                className={`${
                  compactCards ? 'text-[11px]' : 'text-[12.5px] sm:text-[13px]'
                } font-bold leading-tight text-[#F4F4F6]`}
              >
                {meta.title}
              </div>
              <div
                className={`flex flex-col gap-0.5 pt-0.5 ${
                  compactCards ? 'text-[10px]' : 'text-[11.5px] sm:text-[12px]'
                } font-semibold leading-tight`}
              >
                <div className={theme.passiveTextClass}>
                  ★ {meta.passive}
                </div>
                <div className="text-slate-200/95">
                  <span aria-hidden="true" className="text-[#FFC700]">
                    ⚡{' '}
                  </span>
                  {meta.overdriveName}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

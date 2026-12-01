import type { CharacterId } from '../engine/types';

export interface HeroTheme {
  readonly titleCardSelectedClass: string;
  readonly codeTextClass: string;
  readonly passiveTextClass: string;
  readonly portraitDossierBorderClass: string;
  readonly portraitCodexActiveBorderClass: string;
  readonly portraitTitleActiveBorderClass: string;
  readonly codexTabActiveClass: string;
  readonly codexAccentTextClass: string;
  readonly codexAccentBorderClass: string;
}

/**
 * Canonical per-Hero Tailwind accent classes (written as static strings so Tailwind v4 JIT
 * retains every utility without dynamic string interpolation).
 */
export const HERO_THEME: Record<CharacterId, HeroTheme> = {
  kira: {
    titleCardSelectedClass: 'border-[#00F0FF] bg-cyan-950/40 ring-1 ring-[#00F0FF]/75',
    codeTextClass: 'text-[#00F0FF]',
    passiveTextClass: 'text-cyan-300',
    portraitDossierBorderClass:
      'border-[#00F0FF]/75 bg-gradient-to-b from-cyan-950/45 via-slate-950/75 to-slate-950/90',
    portraitCodexActiveBorderClass: 'border-[#00F0FF]/80 bg-cyan-950/40',
    portraitTitleActiveBorderClass: 'border-[#00F0FF]/75 bg-cyan-950/35',
    codexTabActiveClass: 'border-[#00F0FF] bg-cyan-950/45 text-[#00F0FF]',
    codexAccentTextClass: 'text-[#00F0FF]',
    codexAccentBorderClass: 'border-[#00F0FF]/65',
  },
  auraline: {
    titleCardSelectedClass: 'border-[#FFC700] bg-amber-950/40 ring-1 ring-[#FFC700]/75',
    codeTextClass: 'text-[#FFC700]',
    passiveTextClass: 'text-amber-300',
    portraitDossierBorderClass:
      'border-[#FFC700]/75 bg-gradient-to-b from-amber-950/45 via-slate-950/75 to-cyan-950/40',
    portraitCodexActiveBorderClass: 'border-[#FFC700]/80 bg-amber-950/40',
    portraitTitleActiveBorderClass: 'border-[#FFC700]/75 bg-amber-950/35',
    codexTabActiveClass: 'border-[#FFC700] bg-amber-950/45 text-[#FFC700]',
    codexAccentTextClass: 'text-[#FFC700]',
    codexAccentBorderClass: 'border-[#FFC700]/65',
  },
  zuri: {
    titleCardSelectedClass: 'border-[#10B981] bg-emerald-950/40 ring-1 ring-[#10B981]/75',
    codeTextClass: 'text-[#34D399]',
    passiveTextClass: 'text-emerald-300',
    portraitDossierBorderClass:
      'border-[#10B981]/75 bg-gradient-to-b from-emerald-950/45 via-slate-950/75 to-slate-950/90',
    portraitCodexActiveBorderClass: 'border-[#10B981]/80 bg-emerald-950/40',
    portraitTitleActiveBorderClass: 'border-[#10B981]/80 bg-emerald-950/35',
    codexTabActiveClass: 'border-[#10B981] bg-emerald-950/45 text-[#34D399]',
    codexAccentTextClass: 'text-[#34D399]',
    codexAccentBorderClass: 'border-[#10B981]/65',
  },
  bozena: {
    titleCardSelectedClass: 'border-[#E879F9] bg-fuchsia-950/40 ring-1 ring-[#E879F9]/75',
    codeTextClass: 'text-[#E879F9]',
    passiveTextClass: 'text-fuchsia-300',
    portraitDossierBorderClass:
      'border-[#E879F9]/75 bg-gradient-to-b from-fuchsia-950/45 via-slate-950/75 to-amber-950/35',
    portraitCodexActiveBorderClass: 'border-[#E879F9]/80 bg-fuchsia-950/40',
    portraitTitleActiveBorderClass: 'border-[#E879F9]/80 bg-fuchsia-950/35',
    codexTabActiveClass: 'border-[#E879F9] bg-fuchsia-950/45 text-[#E879F9]',
    codexAccentTextClass: 'text-[#E879F9]',
    codexAccentBorderClass: 'border-[#E879F9]/65',
  },
  leopold: {
    titleCardSelectedClass: 'border-[#FB923C] bg-orange-950/40 ring-1 ring-[#FB923C]/75',
    codeTextClass: 'text-[#FB923C]',
    passiveTextClass: 'text-orange-300',
    portraitDossierBorderClass:
      'border-[#FB923C]/75 bg-gradient-to-b from-orange-950/45 via-slate-950/75 to-blue-950/40',
    portraitCodexActiveBorderClass: 'border-[#FB923C]/80 bg-orange-950/40',
    portraitTitleActiveBorderClass: 'border-[#FB923C]/80 bg-orange-950/35',
    codexTabActiveClass: 'border-[#FB923C] bg-orange-950/45 text-[#FB923C]',
    codexAccentTextClass: 'text-[#FB923C]',
    codexAccentBorderClass: 'border-[#FB923C]/65',
  },
};

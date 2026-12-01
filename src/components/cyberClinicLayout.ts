import type { CyberImplantId } from '../engine/types';

export interface ClinicKeyDownOptions {
  modalOpen: boolean;
  pendingImplant: CyberImplantId | null;
  clinicChoices: readonly CyberImplantId[];
  onChooseModule: (id: CyberImplantId) => void;
  onCancelPending: () => void;
}

export interface ClinicKeyboardEventLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  target: EventTarget | null;
  preventDefault: () => void;
  stopImmediatePropagation: () => void;
}

/** Handles Restorative Clinic keyboard shortcuts, intercepting Escape in capture phase during replacement mode. */
export function handleClinicKeyDown(
  e: ClinicKeyboardEventLike,
  {
    modalOpen,
    pendingImplant,
    clinicChoices,
    onChooseModule,
    onCancelPending,
  }: ClinicKeyDownOptions,
): boolean {
  if (modalOpen) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (
    (typeof HTMLInputElement !== 'undefined' && e.target instanceof HTMLInputElement) ||
    (typeof HTMLTextAreaElement !== 'undefined' && e.target instanceof HTMLTextAreaElement) ||
    (typeof HTMLSelectElement !== 'undefined' && e.target instanceof HTMLSelectElement)
  ) {
    return false;
  }
  if (pendingImplant) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      onCancelPending();
      return true;
    }
    return false;
  }
  if (e.key === '1' && clinicChoices[0]) {
    e.preventDefault();
    onChooseModule(clinicChoices[0]);
    return true;
  }
  if (e.key === '2' && clinicChoices[1]) {
    e.preventDefault();
    onChooseModule(clinicChoices[1]);
    return true;
  }
  if (e.key === '3' && clinicChoices[2]) {
    e.preventDefault();
    onChooseModule(clinicChoices[2]);
    return true;
  }
  return false;
}

/** Returns responsive layout classes for CyberClinicView across compact-landscape, stacked (< lg), and desktop (lg+) viewports. */
export function getClinicLayoutClasses(isCompactLandscape: boolean) {
  if (isCompactLandscape) {
    return {
      main: 'cyber-vista-bg flex flex-1 min-h-0 flex-col items-center justify-center overflow-hidden px-2 py-1',
      container: 'flex max-h-full w-full max-w-[1620px] flex-1 min-h-0 flex-row items-stretch gap-2',
      panel: 'chrome-glass flex max-h-full flex-1 min-w-0 flex-col overflow-hidden rounded-2xl p-2.5',
      body: 'flex-1 min-h-0 overflow-y-auto mt-1.5 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-1.5',
    };
  }
  return {
    main: 'cyber-vista-bg flex flex-1 min-h-0 flex-col items-center overflow-y-auto px-3 py-3 sm:px-6 sm:py-4 lg:justify-center lg:overflow-hidden',
    container: 'my-auto flex w-full max-w-[1620px] flex-col items-center gap-3 lg:max-h-full lg:flex-1 lg:min-h-0 lg:flex-row lg:items-end lg:gap-5',
    panel: 'chrome-glass flex w-full min-w-0 flex-col rounded-2xl p-4 sm:p-5 md:p-6 lg:max-h-full lg:flex-1 lg:overflow-hidden',
    body: 'mt-2.5 flex flex-col gap-3 border-t border-white/15 pt-2.5 lg:flex-1 lg:min-h-0 lg:overflow-y-auto',
  };
}

/** Returns wrapper and canvas classes for NurseStageCanvas, keeping the outer wrapper pointer-events-none and capping stacked (< lg) height. */
export function getNurseStageLayoutClasses(isCompactLandscape: boolean) {
  return {
    wrapper: `pointer-events-none relative z-20 flex shrink-0 flex-col items-center justify-end select-none ${
      isCompactLandscape
        ? 'w-[150px] sm:w-[170px] -mb-1'
        : 'w-full max-w-[340px] lg:w-[320px] xl:w-[360px] lg:-mr-4 xl:-mr-6'
    }`,
    canvas: `pointer-events-none object-contain filter drop-shadow-[0_16px_36px_rgba(0,0,0,0.85)] ${
      isCompactLandscape
        ? 'h-[270px] sm:h-[300px] w-auto'
        : 'h-[220px] sm:h-[260px] md:h-[300px] lg:h-[560px] xl:h-[620px] w-auto'
    }`,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getClinicLayoutClasses,
  getNurseStageLayoutClasses,
  handleClinicKeyDown,
} from './cyberClinicLayout';
import type { CyberImplantId } from '../engine/types';

test('getClinicLayoutClasses scrolls cleanly on stacked (< lg) viewports and locks on desktop (lg+)', () => {
  const stacked = getClinicLayoutClasses(false);
  assert.ok(stacked.main.includes('overflow-y-auto'));
  assert.ok(stacked.main.includes('lg:overflow-hidden'));
  assert.ok(!/(^|\s)overflow-hidden(\s|$)/.test(stacked.main));
  assert.ok(stacked.container.includes('my-auto'));
  assert.ok(!/(^|\s)overflow-hidden(\s|$)/.test(stacked.panel));
  assert.ok(stacked.panel.includes('lg:overflow-hidden'));
  assert.ok(stacked.body.includes('lg:overflow-y-auto'));

  const compact = getClinicLayoutClasses(true);
  assert.ok(compact.main.includes('overflow-hidden'));
  assert.ok(compact.container.includes('flex-row'));
});

test('getNurseStageLayoutClasses makes wrapper pointer-events-none and caps stacked (< lg) canvas height', () => {
  const stacked = getNurseStageLayoutClasses(false);
  assert.ok(stacked.wrapper.includes('pointer-events-none'));
  assert.ok(stacked.canvas.includes('pointer-events-none'));
  assert.ok(stacked.canvas.includes('h-[220px] sm:h-[260px] md:h-[300px]'));
  assert.ok(stacked.canvas.includes('lg:h-[560px] xl:h-[620px]'));

  const compact = getNurseStageLayoutClasses(true);
  assert.ok(compact.wrapper.includes('pointer-events-none'));
  assert.ok(compact.canvas.includes('h-[270px] sm:h-[300px]'));
});

test('handleClinicKeyDown cancels pendingImplant on Escape and selects modules on 1/2/3', () => {
  const choices: CyberImplantId[] = [
    'monowire_edge',
    'aegis_capacitor',
    'synapse_overclock',
  ];

  const makeEvent = (key: string) => {
    let prevented = false;
    let stopped = false;
    return {
      event: {
        key,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: null,
        preventDefault: () => {
          prevented = true;
        },
        stopImmediatePropagation: () => {
          stopped = true;
        },
      },
      get prevented() {
        return prevented;
      },
      get stopped() {
        return stopped;
      },
    };
  };

  let cancelled = false;
  let chosen: CyberImplantId | null = null;
  const esc = makeEvent('Escape');
  const handledEsc = handleClinicKeyDown(esc.event, {
    modalOpen: false,
    pendingImplant: 'monowire_edge',
    clinicChoices: choices,
    onChooseModule: (id) => {
      chosen = id;
    },
    onCancelPending: () => {
      cancelled = true;
    },
  });
  assert.equal(handledEsc, true);
  assert.equal(esc.prevented, true);
  assert.equal(esc.stopped, true);
  assert.equal(cancelled, true);
  assert.equal(chosen, null);

  for (const [idx, key] of (['1', '2', '3'] as const).entries()) {
    let picked: CyberImplantId | null = null;
    const ev = makeEvent(key);
    const handled = handleClinicKeyDown(ev.event, {
      modalOpen: false,
      pendingImplant: null,
      clinicChoices: choices,
      onChooseModule: (id) => {
        picked = id;
      },
      onCancelPending: () => {},
    });
    assert.equal(handled, true);
    assert.equal(ev.prevented, true);
    assert.equal(picked, choices[idx]);
  }

  const suppressed = makeEvent('1');
  const handledModal = handleClinicKeyDown(suppressed.event, {
    modalOpen: true,
    pendingImplant: null,
    clinicChoices: choices,
    onChooseModule: () => {},
    onCancelPending: () => {},
  });
  assert.equal(handledModal, false);
  assert.equal(suppressed.prevented, false);
});

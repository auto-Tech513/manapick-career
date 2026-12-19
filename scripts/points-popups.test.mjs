import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_POPUPS,
  daysToNextStreakBonus,
  decidePopup,
  isIntroEligible,
  isMotivateEligible,
  motivateMilestoneLine,
  normalizePopups,
  syncReachEpisode
} from '../lib/points-popups.ts';

// lib/points の STREAK_BONUSES と同じ値（節目表の正本は lib/points）
const BONUSES = { 3: 10, 5: 20, 10: 40, 20: 80, 30: 120 };

const base = structuredClone(EMPTY_POPUPS);
const ctx = {
  balance: 0,
  streakDays: 0,
  stampsTotal: 0,
  today: '2026-12-19',
  isPointsPage: false,
  sessionShown: false,
  hasGrant: false
};

test('normalize: v!=1 / non-object returns initial, missing fields filled, unknown dropped', () => {
  assert.deepEqual(normalizePopups(null), EMPTY_POPUPS);
  assert.deepEqual(normalizePopups({ v: 2, pv: 9 }), EMPTY_POPUPS);
  const n = normalizePopups({ v: 1, pv: 3, f: { shown: true, at: 'x' }, extra: 1 });
  assert.equal(n.pv, 3);
  assert.equal(n.f.shown, true);
  assert.equal('extra' in n, false);
  assert.deepEqual(n.m, EMPTY_POPUPS.m);
});

test('R: pending only at >=500 and not in episode; episode ends below 500', () => {
  assert.equal(decidePopup(base, { ...ctx, balance: 500 }).kind, 'reach500');
  assert.notEqual(decidePopup(base, { ...ctx, balance: 499 }).kind, 'reach500');
  const inEp = { ...structuredClone(base), r: { inEpisode: true, shown: 1, lastAt: 'x' } };
  assert.notEqual(decidePopup(inEp, { ...ctx, balance: 600 }).kind, 'reach500');
  assert.equal(syncReachEpisode(inEp, 400).r.inEpisode, false);
  assert.equal(decidePopup(syncReachEpisode(inEp, 400), { ...ctx, balance: 500 }).kind, 'reach500');
});

test('R: deferred when a popup was already shown this session, grant still shows', () => {
  assert.equal(decidePopup(base, { ...ctx, balance: 500, sessionShown: true, hasGrant: true }).kind, 'deferred-reach500');
});

test('serialization priority: R > grant > M > F', () => {
  const mState = structuredClone(base);
  mState.pv = 3;
  // M は基準を記録済みの状態が前提（基準が無い新規ユーザーには出ない）
  mState.m = { lastDate: null, lastAt: 'x', bal: 5, stamps: 0 };
  assert.equal(decidePopup(mState, { ...ctx, balance: 500, hasGrant: true }).kind, 'reach500');
  assert.equal(decidePopup(mState, { ...ctx, balance: 10, hasGrant: true }).kind, 'grant');
  assert.equal(decidePopup(mState, { ...ctx, balance: 10 }).kind, 'motivate');
  const fState = structuredClone(base);
  fState.pv = 3;
  assert.equal(decidePopup(fState, { ...ctx, balance: 0 }).kind, 'intro');
});

test('F: only from 3rd page view, never after shown or after points page seen', () => {
  const s = structuredClone(base);
  s.pv = 2;
  assert.equal(isIntroEligible(s), false);
  s.pv = 3;
  assert.equal(isIntroEligible(s), true);
  assert.equal(isIntroEligible({ ...s, f: { shown: true, at: 'x' } }), false);
  assert.equal(isIntroEligible({ ...s, pointsSeen: true }), false);
  assert.equal(decidePopup({ ...s, pv: 3 }, { ...ctx, isPointsPage: true }).kind, 'none');
});

test('M: needs record, a new JST day, and progress since last M', () => {
  const s = structuredClone(base);
  assert.equal(isMotivateEligible(s, { balance: 0, streakDays: 0, stampsTotal: 0, today: '2026-12-19' }), false);
  // 基準が無い状態では、前進があっても M の対象外（新規ユーザーの先行発火防止）
  assert.equal(isMotivateEligible(s, { balance: 5, streakDays: 1, stampsTotal: 0, today: '2026-12-19' }), false);
  // 基準を記録済みの状態（初回評価で lastAt を印として記録し、lastDate は表示日ではないので null）では、
  // 基準からの前進で M の対象になる
  const withBaseline = { ...structuredClone(base), m: { lastDate: null, lastAt: 'x', bal: 0, stamps: 0 } };
  assert.equal(isMotivateEligible(withBaseline, { balance: 5, streakDays: 1, stampsTotal: 0, today: '2026-12-19' }), true);
  const shown = { ...structuredClone(base), m: { lastDate: '2026-12-19', lastAt: 'x', bal: 5, stamps: 0 } };
  assert.equal(isMotivateEligible(shown, { balance: 10, streakDays: 2, stampsTotal: 0, today: '2026-12-19' }), false);
  assert.equal(isMotivateEligible(shown, { balance: 5, streakDays: 2, stampsTotal: 0, today: '2026-12-20' }), false);
  assert.equal(isMotivateEligible(shown, { balance: 10, streakDays: 2, stampsTotal: 0, today: '2026-12-20' }), true);
  assert.equal(isMotivateEligible(shown, { balance: 5, streakDays: 2, stampsTotal: 1, today: '2026-12-20' }), true);
});

test('M milestone: tier-2 never uses the 500pt line; nearest milestone only', () => {
  const line = motivateMilestoneLine(30, daysToNextStreakBonus(BONUSES, 1));
  assert.ok(line && !line.includes('500pt'));
  assert.equal(motivateMilestoneLine(1, daysToNextStreakBonus(BONUSES, 1)), 'スタンプはあと1個です');
  assert.equal(daysToNextStreakBonus(BONUSES, 1), 2);
  assert.equal(daysToNextStreakBonus(BONUSES, 3), 2);
  assert.equal(daysToNextStreakBonus(BONUSES, 30), 3);
});

test('session limit: no F/M after a popup this session', () => {
  const s = structuredClone(base);
  s.pv = 3;
  assert.equal(decidePopup(s, { ...ctx, sessionShown: true }).kind, 'none');
});

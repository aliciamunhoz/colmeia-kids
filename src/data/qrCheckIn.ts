import type { Attendance, ID } from '@/types/models';

export const CHECKIN_QR_TYPE = 'colmeia-checkin';
export const COURSE_CHECKIN_QR = 'DM-2026-DayCare';

export const buildCheckInQr = (daycareId: ID) => JSON.stringify({ type: CHECKIN_QR_TYPE, daycareId });

export function parseCheckInQr(text: string): { daycareId?: ID } | null {
  if (text.trim() === COURSE_CHECKIN_QR) return {};
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== 'object' || value === null) return null;
    const { type, daycareId } = value as { type?: unknown; daycareId?: unknown };
    if (type !== CHECKIN_QR_TYPE || typeof daycareId !== 'string' || !daycareId) return null;
    return { daycareId };
  } catch {
    return null;
  }
}

export type QrCheckInDecision =
  | { ok: true; action: 'checkIn' | 'checkOut' }
  | { ok: false; reason: 'invalid' | 'wrongDaycare' | 'alreadyDone' };

export function decideQrCheckIn(text: string, childDaycareId: ID | undefined, attendance: Attendance | undefined): QrCheckInDecision {
  const qr = parseCheckInQr(text);
  if (!qr) return { ok: false, reason: 'invalid' };
  if (qr.daycareId && qr.daycareId !== childDaycareId) return { ok: false, reason: 'wrongDaycare' };
  if (!attendance?.checkIn) return { ok: true, action: 'checkIn' };
  if (!attendance.checkOut) return { ok: true, action: 'checkOut' };
  return { ok: false, reason: 'alreadyDone' };
}

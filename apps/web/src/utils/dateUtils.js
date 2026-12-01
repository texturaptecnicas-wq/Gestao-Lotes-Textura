import { COMPANY_TIME_ZONE } from '@/utils/paintedPending';

/**
 * Returns today's date in the company timezone as YYYY-MM-DD.
 * Uses Intl.DateTimeFormat so the result never depends on the device zone.
 */
export function todayISO() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: COMPANY_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Shifts a YYYY-MM-DD date by N days. All arithmetic is done in UTC so the
 * result never drifts when the device timezone differs from the company zone.
 */
export function shiftDate(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  const yy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Formats a YYYY-MM-DD date for display (e.g. "qua., 21/10").
 * Built from the date parts directly so it is immune to timezone shifts —
 * a pure calendar date is never converted through an instant.
 */
export function formatDisplay(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' });
  return `${weekday}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
}

/**
 * A empresa não trabalha sábado nem domingo.
 * True quando a data YYYY-MM-DD cai num fim de semana (calculado em UTC, sem
 * depender do fuso do aparelho).
 */
export function isWeekend(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 || day === 6;
}

/**
 * Anda N dias úteis (segunda a sexta) a partir da data, pulando sábado e
 * domingo. Ex.: sexta + 1 = segunda; segunda - 1 = sexta.
 * Feriados não são considerados.
 */
export function shiftBusinessDays(iso, days) {
  const step = days < 0 ? -1 : 1;
  let remaining = Math.abs(days);
  let current = iso;
  while (remaining > 0) {
    current = shiftDate(current, step);
    if (!isWeekend(current)) remaining -= 1;
  }
  return current;
}

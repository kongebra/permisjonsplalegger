import { getMonth } from 'date-fns';

const MONTHS = ['september', 'oktober', 'november'];

/**
 * Hvorfor barnehageretten starter når den gjør, etter fødselsmåneden
 * (barnehageloven § 16, docs/nav/barnehagerett.md).
 */
export function describeDaycareRight(birthDate: Date): string {
  const month = getMonth(birthDate); // 0-indeksert
  if (month === 11) {
    return 'Barn født i desember har rett til plass først fra august i det andre året etter fødselen.';
  }
  if (month >= 8) {
    const name = MONTHS[month - 8];
    return `Barn født i ${name} har rett til plass innen utgangen av ${name} året etter, så oppstarten kan bli noen uker senere.`;
  }
  return 'Barn født fra januar til august har rett til plass fra august året etter.';
}

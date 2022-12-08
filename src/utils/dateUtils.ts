import { FormatDate, Locales } from '../constants';
import { IFormatToParts } from '../interfaces';
import { isEmpty } from '../utils/valueUtil';

/**
 * Format date
 * @param date
 * @param timeZone
 * @param format
 * @returns
 */
export const formatDate = (
  date: string,
  timeZone = 'GMT+07',
  format = 'YYYY-MM-DD',
): string => {
  const now = new Date(date);
  if (now instanceof Date) {
    return Utilities.formatDate(now, timeZone, format);
  } else {
    return '';
  }
};

/**
 * Date to string with format by literal
 * @param date
 * @param format
 * @returns
 */
export const date2String = (date: string, format = 'YYYY-MM-DD'): string => {
  const locale = 'en';
  const now = !isEmpty(date) ? new Date(date) : new Date();
  const literal = format.includes('-') ? '-' : '/';
  const year = new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(now);
  const month = new Intl.DateTimeFormat(locale, { month: '2-digit' }).format(
    now,
  );
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric' }).format(now);
  let result = '';
  switch (format) {
    case FormatDate['YYYY-MM-DD']:
      result = `${year}${literal}${month}${literal}${day}`;
      break;
    case FormatDate['MM-DD-YYYY']:
      result = `${month}${literal}${day}${literal}${year}`;
      break;
    case FormatDate['DD-MM-YYYY']:
      result = `${day}${literal}${month}${literal}${year}`;
      break;
  }
  return result;
};

/**
 * Date locale to string
 * @param date
 * @param locale
 * @returns
 */
export const dateLocale2String = (date: string, locale = 'en'): string => {
  const now = !isEmpty(date) ? new Date(date) : new Date();
  const lstDate = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).formatToParts(now);
  let result = '';
  lstDate.map((item: IFormatToParts) => {
    if (locale === Locales.vi || locale === Locales['vi-VN']) {
      if (item.type === 'literal') {
        /* empty */
      }
      if (item.type === 'day') {
        result = result + `Ngày ${item.value}` + ' ';
      }
      if (item.type === 'month') {
        result = result + item.value + ' ';
      }
      if (item.type === 'year') {
        result = result + `năm ${item.value}`;
      }
    } else {
      result = result + item.value;
    }
  });
  return result;
};

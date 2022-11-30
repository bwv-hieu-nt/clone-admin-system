import { isEmpty, isNil } from '../libs';

/**
 * Format number with comma
 * @param val
 * @returns string
 */
export const numberWithComma = (val: string): string => {
  if (isNil(String(val))) {
    return val;
  }
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * Format number with currency
 * @param value
 * @param isCurrency
 * @returns string
 */
export const number = (value?: number | string, isCurrency = false): string => {
  if (isEmpty(String(value))) {
    return '';
  }
  const prefix = isCurrency ? '￥' : '';
  let temp = '';
  temp = numberWithComma(String(value));
  return temp.length > 0 ? `${prefix}${temp}` : '';
};

/**
 * Capitalize first letter
 * @param val
 * @returns string
 */
export const toUpperCaseFirstLetter = (val: string): string => {
  return !isEmpty(val) ? val.charAt(0).toUpperCase() + val.slice(1) : val;
};

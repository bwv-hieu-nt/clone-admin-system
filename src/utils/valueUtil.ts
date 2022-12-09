import { isNil } from '../libs/lodashLib';

export function isEmpty(val: any): boolean {
  return val === undefined ||
    val === null ||
    val == null ||
    val === '' ||
    val == '' ||
    val.length <= 0
    ? true
    : false;
}

/**
 * Format number with comma
 * @param val
 * @returns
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
 * @returns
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
 * @returns
 */
export const toUpperCaseFirstLetter = (val: string): string => {
  return !isEmpty(val) ? val.charAt(0).toUpperCase() + val.slice(1) : val;
};

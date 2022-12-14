import { isNil } from '../libs/lodashLib';

export const isEmpty = (val: any): boolean => {
  return val === undefined ||
    val === null ||
    val == null ||
    val === '' ||
    val == '' ||
    val.length <= 0
    ? true
    : false;
};

/**
 * Format number with comma
 * @param val
 * @returns
 */
export const numberWithComma = (val: string | number): string | number => {
  if (isNil(val)) {
    return val;
  }
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * Format number with currency
 * @param value
 * @param isCurrency
 * @param isSpace
 * @returns
 */
export const number = (
  value: string | number,
  isCurrency = '￥',
  isSpace = false,
): string => {
  if (isEmpty(value)) {
    return '';
  }
  const space = isSpace ? ' ' : '';
  const prefix = isCurrency;
  const temp = numberWithComma(value);
  let result = '';
  if (String(temp).length > 0) {
    if (isCurrency === '￥') {
      result = `${prefix}${space}${temp}`;
    } else {
      result = `${temp}${space}${prefix}`;
    }
  }
  return result;
};

/**
 * Capitalize first letter
 * @param val
 * @returns
 */
export const toUpperCaseFirstLetter = (val: string): string => {
  return !isEmpty(val) ? val.charAt(0).toUpperCase() + val.slice(1) : val;
};

/**
 * Format field pattern
 * @param field
 * @returns
 */
export const formatFieldPattern = (field: string) => {
  return Utilities.formatString('{{%s}}', field);
};

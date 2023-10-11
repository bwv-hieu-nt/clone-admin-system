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
  isCurrency = '¥',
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
    if (isCurrency === '¥') {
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

/**
 * Column to letter
 * Ex: 10 -> J
 * @param column
 * @returns
 */
export const columnToLetter = (column: number) => {
  let temp,
    letter = '';
  while (column > 0) {
    temp = (column - 1) % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    column = (column - temp - 1) / 26;
  }
  return letter;
};

/**
 * Letter to column
 * Ex: J -> 10
 * @param letter
 * @returns
 */
export const letterToColumn = (letter: string) => {
  let column = 0;
  const length = letter.length;
  for (let i = 0; i < length; i++) {
    column += (letter.charCodeAt(i) - 64) * Math.pow(26, length - i - 1);
  }
  return column;
};

/**
 * Map field with letter
 * @param fields
 * @returns
 */
export const mapFieldWithLetter = (fields: Array<string>) => {
  const obj: any = {};
  for (let i = 0; i < fields.length; i++) {
    obj[fields[i]] = columnToLetter(i + 1);
  }
  return obj;
};

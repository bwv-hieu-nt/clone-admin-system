export function isNil(value: string) {
  return value == null;
}

export function isNull(value: string) {
  return value === null;
}

export const isEmpty = (val: string): boolean => {
  return val === undefined || val === null || val == null || val.length <= 0
    ? true
    : false;
};

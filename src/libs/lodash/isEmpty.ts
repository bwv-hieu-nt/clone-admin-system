export function isEmpty(val: any): boolean {
  return val === undefined || val === null || val == null || val.length <= 0
    ? true
    : false;
}

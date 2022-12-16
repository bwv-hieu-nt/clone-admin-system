import { DefaultRange } from '../constants/sheets';
import { ISheetDataObject } from '../interfaces/sheets';
import { getEnvConfig } from './scriptUtil';
import { isEmpty } from './valueUtil';

const NUMBER_CELL_COLUMN = 1;
const COUNT_ROW = 1;

/**
 * Get spreadsheet by id
 * @param sheetId
 * @returns
 */
export const getSpreadsheet = (sheetId?: string) => {
  try {
    if (isEmpty(sheetId)) {
      sheetId = getEnvConfig()?.PROJECT_LIST_SHEET_ID || '';
    }
    return SpreadsheetApp.openById(sheetId || '');
  } catch (err) {
    Logger.log(err);
    return false;
  }
};

/**
 * Get sheet by name sheet
 * @param sheetName
 * @param sheetId
 * @returns
 */
export const getSheet = (sheetName?: string, sheetId?: string) => {
  try {
    const spreadsheet:
      | GoogleAppsScript.Spreadsheet.Spreadsheet
      | undefined
      | boolean = getSpreadsheet(sheetId);
    if (spreadsheet) {
      const sheet = sheetName
        ? spreadsheet?.getSheetByName(sheetName)
        : spreadsheet?.getSheets()[0];
      return sheet ? spreadsheet?.setActiveSheet(sheet) : null;
    }
    return null;
  } catch (err) {
    Logger.log(err);
    return null;
  }
};

/**
 * Get sheet data
 * @param sheetName
 * @param sheetId
 * @returns
 */
export const getSheetData = (sheetName: string, sheetId?: string) => {
  return sheetDataToObject(sheetName, sheetId);
};

/**
 * Get sheet data with header content
 * @param sheetName
 * @param sheetId
 * @returns
 */
export const getSheetDataWithHeaderContent = (
  sheetName: string,
  sheetId?: string,
) => {
  const data = sheetDataToObject(sheetName, sheetId);
  const headerData = !isEmpty(data) ? data.shift() : [];
  return {
    header: headerData,
    content: data,
  };
};

/**
 * Get sheet data group by value of key field
 * @param datas
 * @param keyField
 * @returns
 */
export const getSheetDataGrouByKeyField = (
  datas: ISheetDataObject[],
  keyField: string,
) => {
  const result: ISheetDataObject[] = [];
  for (const data of datas) {
    if (result.length === 0) {
      result.push({
        row: data.row,
        data: {
          ...data.data,
          group: [],
        },
      });
    } else {
      let isSame = false;
      for (const r of result) {
        if (r.data[keyField] === data.data[keyField]) {
          r.data.group.push({
            row: data.row,
            data: data.data,
          });
          isSame = true;
          break;
        }
      }
      if (!isSame) {
        result.push({
          row: data.row,
          data: {
            ...data.data,
            group: [],
          },
        });
      }
    }
  }
  return result;
};

/**
 * Sheet data to object
 * @param sheetName
 * @param sheetId
 * @returns
 */
const sheetDataToObject = (sheetName: string, sheetId?: string) => {
  const sheet = getSheet(sheetName, sheetId);
  const data: ISheetDataObject[] = [];
  if (sheet) {
    let headerRows = getHeaderRows(sheetName)[0];
    headerRows = headerRows.map((item) => {
      return item.replace(/\s+/g, '_').toLowerCase();
    });
    data.push({
      row: DefaultRange.rowHeader,
      data: {},
    });
    for (const header in headerRows) {
      // eslint-disable-next-line no-prototype-builtins
      if (headerRows.hasOwnProperty(header)) {
        data[0].data[headerRows[header]] = headerRows[header];
      }
    }
    const contentRows = getContentRows(sheetName);
    for (let r = 0; r < contentRows.length; r++) {
      const row = contentRows[r];
      const record: ISheetDataObject = {
        row: r + DefaultRange.rowContent,
        data: {},
      };
      for (const col in headerRows) {
        // eslint-disable-next-line no-prototype-builtins
        if (headerRows.hasOwnProperty(col)) {
          record.data[headerRows[col]] = row[col];
        }
      }
      data.push(record);
    }
  }
  return data;
};

/**
 * Get header row
 * @param sheetName
 * @param sheetId
 * @returns
 */
export const getHeaderRows = (sheetName: string, sheetId?: string) => {
  const sheet = getSheet(sheetName, sheetId);
  let result: any[][] = [];
  if (sheet) {
    result = sheet
      .getRange(
        DefaultRange.rowHeader,
        NUMBER_CELL_COLUMN,
        COUNT_ROW,
        sheet.getLastColumn(),
      )
      .getValues();
  }
  return result;
};

/**
 * Get content row
 * @param sheetName
 * @param sheetId
 * @returns
 */
export const getContentRows = (sheetName: string, sheetId?: string) => {
  const sheet = getSheet(sheetName, sheetId);
  let result: any[][] = [];
  if (sheet && sheet.getDataRange().getValues().length > 1) {
    result = sheet
      .getRange(
        DefaultRange.rowContent,
        NUMBER_CELL_COLUMN,
        sheet.getLastRow() - DefaultRange.rowHeader,
        sheet.getLastColumn(),
      )
      .getValues();
  }
  return result;
};

/**
 * Enable protection
 * @param sheetId
 * @param sheetName
 */
export const enableProtectionSheet = (sheetId: string, sheetName?: string) => {
  const sheet = getSheet(sheetName, sheetId);
  const protection = sheet?.protect().setDescription('Protected sheet');
  const effectiveUser = Session.getEffectiveUser();
  protection?.addEditor(effectiveUser);
  protection?.removeEditors(protection.getEditors());
  if (protection?.canDomainEdit()) {
    protection.setDomainEdit(false);
  }
};

/**
 * Disable protection
 * @param sheetId
 * @param sheetName
 */
export const disableProtectionSheet = (sheetId: string, sheetName?: string) => {
  const sheet = getSheet(sheetName, sheetId);
  const protection = sheet?.getProtections(
    SpreadsheetApp.ProtectionType.SHEET,
  )[0];
  if (protection && protection.canEdit()) {
    protection.remove();
  }
};

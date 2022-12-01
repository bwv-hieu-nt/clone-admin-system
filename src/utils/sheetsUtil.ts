import Spreadsheet = GoogleAppsScript.Spreadsheet.Spreadsheet;
import { getEnvConfig } from './scriptUtil';

/**
 * Get spreadsheet by id
 * @returns
 */
export const getSpreadsheet = () => {
  try {
    return SpreadsheetApp.openById(getEnvConfig()?.PROJECT_LIST_SHEET_ID || '');
  } catch (err) {
    Logger.log(err);
  }
};

/**
 * Get sheet by name sheet
 * @param nameSheet
 * @returns
 */
export const getSheet = (nameSheet?: string) => {
  try {
    const spreadsheet: Spreadsheet | undefined = getSpreadsheet();
    const sheet = nameSheet
      ? spreadsheet?.getSheetByName(nameSheet)
      : spreadsheet?.getSheets()[0];
    return sheet ? spreadsheet?.setActiveSheet(sheet) : null;
  } catch (err) {
    Logger.log(err);
  }
};

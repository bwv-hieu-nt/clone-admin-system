import FolderIterator = GoogleAppsScript.Drive.FolderIterator;
import { isEmpty } from './valueUtil';

/**
 * Get drive folder
 * @param driveId
 * @returns
 */
export const getDriveFolder = (driveId: string) => {
  try {
    return DriveApp.getFolderById(driveId);
  } catch (err) {
    Logger.log(err);
  }
};

/**
 * Get drive id by folder name
 * @param folders
 * @param folderName
 * @returns
 */
export const getDriveIdByFolderName = (
  folders: FolderIterator,
  folderName: string,
) => {
  try {
    let driveId = '';
    while (folders.hasNext()) {
      const folder = folders.next();
      if (folder.getName() === folderName) {
        driveId = folder.getId();
        break;
      }
    }
    return driveId;
  } catch (err) {
    Logger.log(err);
  }
};

/**
 * Get drive id of destination by folder name
 * @param driveId
 * @param folderName
 * @returns
 */
export const getDriveIdDestinationByFolderName = (
  driveId: string,
  folderName: string,
): string => {
  const driveFolder = getDriveFolder(driveId);
  let result = '';
  if (driveFolder) {
    const folders = driveFolder.getFolders();
    result = getDriveIdByFolderName(folders, folderName) || '';
  }
  return result;
};

/**
 * Get drive id by path folder
 * @param rootFolderId : contract/briswell_JP_VN/FY2022/202205 -> get folder id from contract
 * @param pathFolder : briswell_JP_VN/FY2022/202205
 * @returns
 */
export const getDriveIdByPathFolder = (
  rootFolderId: string,
  pathFolder: string,
): string => {
  const pathSplit = pathFolder.split('/');
  let driveId = rootFolderId;
  for (const folderName of pathSplit) {
    const driveApp = DriveApp.getFolderById(driveId);
    const folders = driveApp.getFolders();
    driveId = getDriveIdByFolderName(folders, folderName) || '';
  }
  return driveId;
};

/**
 * Check and create path folder
 * @param rootFolderId : contract/briswell_JP_VN/FY2022/202205 -> get folder id from contract
 * @param pathFolder : briswell_JP_VN/FY2022/202205
 */
export const checkAndCreatePathFolder = (
  rootFolderId: string,
  pathFolder: string,
): void => {
  try {
    const pathSplit = pathFolder.split('/');
    let driveId = rootFolderId;
    for (const folderName of pathSplit) {
      const driveApp = DriveApp.getFolderById(driveId);
      const folders = driveApp.getFolders();
      const renewDriveId = getDriveIdByFolderName(folders, folderName) || '';
      if (isEmpty(renewDriveId)) {
        driveApp.createFolder(folderName);
      } else {
        driveId = renewDriveId;
      }
    }
  } catch (err) {
    Logger.log(err);
  }
};

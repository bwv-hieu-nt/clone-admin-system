import FolderIterator = GoogleAppsScript.Drive.FolderIterator;
import { isEmpty } from './valueUtil';

/**
 * Get drive folder
 * @param folderId
 * @returns
 */
export const getDriveFolder = (folderId: string) => {
  try {
    return DriveApp.getFolderById(folderId);
  } catch (err) {
    Logger.log(err);
    return false;
  }
};

/**
 * Get drive file
 * @param fileId
 * @returns
 */
export const getDriveFile = (fileId: string) => {
  try {
    return DriveApp.getFileById(fileId);
  } catch (err) {
    Logger.log(err);
    return false;
  }
};

/**
 * Get folder id by folder name
 * @param folders
 * @param folderName
 * @returns
 */
export const getFolderIdByFolderName = (
  folders: FolderIterator,
  folderName: string,
) => {
  try {
    let folderId = '';
    while (folders.hasNext()) {
      const folder = folders.next();
      if (folder.getName() === folderName) {
        folderId = folder.getId();
        break;
      }
    }
    return folderId;
  } catch (err) {
    Logger.log(err);
    return '';
  }
};

/**
 * Get folder id of destination by folder name
 * @param folderId
 * @param folderName
 * @returns
 */
export const getFolderIdDestinationByFolderName = (
  folderId: string,
  folderName: string,
) => {
  try {
    const driveFolder = getDriveFolder(folderId);
    let result = '';
    if (driveFolder) {
      const folders = driveFolder.getFolders();
      result = getFolderIdByFolderName(folders, folderName) || '';
    }
    return result;
  } catch (err) {
    Logger.log(err);
    return '';
  }
};

/**
 * Get folder id by path folder
 * @param rootFolderId : contract/briswell_JP_VN/FY2022/202205 -> get folder id from contract
 * @param pathFolder : briswell_JP_VN/FY2022/202205
 * @returns
 */
export const getFolderIdByPathFolder = (
  rootFolderId: string,
  pathFolder: string,
) => {
  try {
    const pathSplit = pathFolder.split('/');
    let folderId = rootFolderId;
    for (const folderName of pathSplit) {
      const driveApp = DriveApp.getFolderById(folderId);
      const folders = driveApp.getFolders();
      folderId = getFolderIdByFolderName(folders, folderName) || '';
    }
    return folderId;
  } catch (err) {
    Logger.log(err);
    return '';
  }
};

/**
 * Check and create path folder
 * @param rootFolderId : contract/briswell_JP_VN/FY2022/202205 -> get folder id from contract
 * @param pathFolder : briswell_JP_VN/FY2022/202205
 */
export const checkAndCreatePathFolder = (
  rootFolderId: string,
  pathFolder: string,
) => {
  try {
    const pathSplit = pathFolder.split('/');
    let folderId = rootFolderId;
    for (const folderName of pathSplit) {
      const driveApp = DriveApp.getFolderById(folderId);
      const folders = driveApp.getFolders();
      const renewDriveId = getFolderIdByFolderName(folders, folderName) || '';
      if (isEmpty(renewDriveId)) {
        driveApp.createFolder(folderName);
      } else {
        folderId = renewDriveId;
      }
    }
    return true;
  } catch (err) {
    Logger.log(err);
    return '';
  }
};

/**
 * Export pdf
 * @param folderId
 * @param fileId
 */
export const exportPdf = (folderId: string, fileId: string) => {
  const folder = DriveApp.getFolderById(folderId);
  const template = DriveApp.getFileById(fileId);
  const blob = template.getBlob().getAs('application/pdf');
  folder.createFile(blob);
};

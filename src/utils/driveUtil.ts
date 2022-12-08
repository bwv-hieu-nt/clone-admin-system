import FolderIterator = GoogleAppsScript.Drive.FolderIterator;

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
    let driveId = null;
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
) => {
  const driveFolder = getDriveFolder(driveId);
  if (driveFolder) {
    const folders = driveFolder.getFolders();
    return getDriveIdByFolderName(folders, folderName);
  }
  return null;
};

/**
 * Get drive id by path folder
 * @param rootFolderId : contract/briswell_JP_VN/FY2022/202205 -> get folder id from contract
 * @param path : briswell_JP_VN/FY2022/202205
 * @returns
 */
export const getDriveIdByPathFolder = (rootFolderId: string, path: string) => {
  const pathSplit = path.split('/');
  let driveId = '';
  let driveApp = DriveApp.getFolderById(rootFolderId);
  for (const folderName of pathSplit) {
    if (driveId !== '') {
      driveApp = DriveApp.getFolderById(driveId);
    }
    const folders = driveApp.getFolders();
    driveId = getDriveIdByFolderName(folders, folderName) || '';
  }
  return driveId;
};

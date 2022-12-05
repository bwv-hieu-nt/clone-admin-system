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

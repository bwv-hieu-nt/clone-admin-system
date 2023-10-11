import { getSpreadsheet } from './sheetsUtil';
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
  folders: GoogleAppsScript.Drive.FolderIterator,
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
        const newFolder = driveApp.createFolder(folderName);
        folderId = newFolder.getId();
      } else {
        folderId = renewDriveId;
      }
    }
    return folderId;
  } catch (err) {
    Logger.log(err);
  }
};

/**
 * Document to pdf
 * @param folderId
 * @param fileId
 */
export const documentToPdf = (folderId: string, fileId: string) => {
  const folder = DriveApp.getFolderById(folderId);
  const template = DriveApp.getFileById(fileId);
  const blob = template.getBlob().getAs('application/pdf');
  const newFile = folder.createFile(blob);
  return newFile.getId();
};

/**
 * Sheet to pdf
 * @param ssId
 * @param folderId
 * @param fileName
 */
export const sheetToPdf = (
  ssId: string,
  fileName: string,
  folderId?: string,
) => {
  const result = {
    blob: null,
    pdfFileId: '',
  };
  const ss = getSpreadsheet(ssId);
  if (ss) {
    const sheet = ss.getActiveSheet();
    const sheetId = sheet.getSheetId();
    const token = ScriptApp.getOAuthToken();
    const url =
      'https://docs.google.com/spreadsheets/d/' +
      ssId +
      '/export?' +
      'format=pdf' +
      '&size=A4' +
      '&scale=4' +
      '&portrait=true' +
      '&top_margin=0.70' +
      '&bottom_margin=0.70' +
      '&left_margin=0.70' +
      '&right_margin=0.70' +
      '&gridlines=false' +
      '&printnotes=false' +
      '&horizontal_alignment=CENTER' +
      '&vertical_alignment=TOP' +
      '&gid=' +
      sheetId;
    const params: GoogleAppsScript.URL_Fetch.URLFetchRequestOptions = {
      method: 'get',
      headers: { authorization: 'Bearer ' + token },
    };
    const blob = UrlFetchApp.fetch(url, params)
      .getBlob()
      .setName(fileName + '.pdf');
    if (blob) {
      (<any>result).blob = blob;
      if (folderId) {
        const folder = DriveApp.getFolderById(folderId);
        const newFile = folder.createFile(blob);
        result.pdfFileId = newFile.getId();
      }
    }
    return result;
  }
};

/**
 * Delete duplicate file
 * @param folderId
 * @param fileName
 * @param isPdf
 */
export const deleteDuplicateFile = (
  folderId: string,
  fileName: string,
  isPdf = false,
) => {
  const driveApp = DriveApp.getFolderById(folderId);
  const files = driveApp.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (file.getName() === fileName) {
      file.setTrashed(true);
    }
    if (isPdf) {
      const filesPdf = driveApp.getFilesByName(`${fileName}.pdf`);
      while (filesPdf.hasNext()) {
        const filePdf = filesPdf.next();
        filePdf.setTrashed(true);
      }
    }
  }
};

/**
 * Delete by folder name
 * @param folderId
 * @param folderName
 */
export const deleteFolderByName = (folderId: string, folderName: string) => {
  const driveApp = DriveApp.getFolderById(folderId);
  const folders = driveApp.getFolders();
  while (folders.hasNext()) {
    const folder = folders.next();
    if (folder.getName() === folderName) {
      folder.setTrashed(true);
    }
  }
};

export const mergePDFs = async (
  idsPdf: Array<string>,
  fileName: string,
  folderId: string,
) => {
  // Retrieve PDF data.
  const data = idsPdf.map(
    (id) => new Uint8Array(DriveApp.getFileById(id).getBlob().getBytes()),
  );

  // Merge PDFs.
  const cdnjs = 'https://cdn.jsdelivr.net/npm/pdf-lib/dist/pdf-lib.min.js';
  eval(UrlFetchApp.fetch(cdnjs).getContentText()); // Load pdf-lib

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  //@ts-ignore
  const pdfDoc = await PDFLib.PDFDocument.create();
  for (let i = 0; i < data.length; i++) {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    //@ts-ignore
    const pdfData = await PDFLib.PDFDocument.load(data[i]);
    const pages = await pdfDoc.copyPages(
      pdfData,
      [...Array(pdfData.getPageCount())].map((_, i) => i),
    );
    pages.forEach((page: any) => pdfDoc.addPage(page));
  }
  const bytes = await pdfDoc.save();

  const folder = DriveApp.getFolderById(folderId);
  const newFile = folder.createFile(
    Utilities.newBlob([...new Int8Array(bytes)], MimeType.PDF, fileName),
  );
  return newFile.getId();
};

import {
  accountingConstant,
  commonConstant,
  docsConstant,
  driveConstant,
  messageContants,
  sheetsConstant,
} from '../constants';
import { accountingType, sheetsType } from '../interfaces';
import {
  date2String,
  dateLocale2String,
  isHoliday,
  isWeekend,
} from '../utils/dateUtil';
import {
  checkAndCreatePathFolder,
  deleteDuplicateFile,
  deleteFolderByName,
  documentToPdf,
  mergePDFs,
  sheetToPdf,
} from '../utils/driveUtil';
import { getEnvConfig } from '../utils/scriptUtil';
import {
  disableProtectionSheet,
  enableProtectionSheet,
  getHeaderRows,
  getSheet,
  getSheetData,
  getSheetDataGrouByKeyField,
} from '../utils/sheetsUtil';
import {
  formatFieldPattern,
  isEmpty,
  letterToColumn,
  mapFieldWithLetter,
  number,
} from '../utils/valueUtil';

/**
 * Handle output
 * @param formObject
 * @returns
 */
const handleOutput = (formObject: accountingType.IFormData) => {
  const lock = LockService.getScriptLock();
  const response = {
    message: '',
    statusMessage: commonConstant.MessageStatus.success,
  };
  if (lock.tryLock(10000)) {
    try {
      const frmTarget: string = formObject.target;
      const frmDocument: string = formObject.document;
      if (!isEmpty(frmTarget)) {
        const splitTarget = frmTarget.split('/'); // ex: mm/yyyy
        const targetMonth = splitTarget[0];
        const targetYear = splitTarget[1];
        const target = `${targetYear}/${targetMonth}`;
        let fiscalYear = Number(targetYear);
        if (Number(targetMonth) < 10) {
          // ex fiscal range: 10/2022 ~ 09/2023
          fiscalYear = Number(targetYear) - 1;
        }
        // Enable protection sheet
        enableProtectionSheet(getEnvConfig()?.PROJECT_LIST_SHEET_ID || '');
        const sheetData = getSheetData(sheetsConstant.DefaultSheetName.name);
        if (sheetData) {
          sheetData.shift();
          const sheetDataGroupby = getSheetDataGrouByKeyField(
            sheetData,
            'project_code',
          );
          // Create contracts & acceptances
          if (
            frmDocument === accountingConstant.Documents.both ||
            frmDocument === accountingConstant.Documents.contract
          ) {
            // Get contract contain folder ID
            const contractFolderId = getEnvConfig()?.BWJ_CONTRACT_FOLDER_ID;
            const contractContainFolderPath =
              driveConstant.FolderOfContract.briswell_JP_VN +
              '/' +
              driveConstant.FolderOfContract.FY +
              fiscalYear +
              '/' +
              date2String(target, 'YYYYMM');
            const contractContainFolderId = checkAndCreatePathFolder(
              contractFolderId!,
              contractContainFolderPath,
            );
            for (const item of sheetDataGroupby) {
              const data: sheetsType.IMainSpreadSheetProjectList & {
                group: sheetsType.ISheetDataObject[];
              } = item.data;
              if (
                data.ordered === commonConstant.Icon.circle &&
                !isEmpty(data.contract_date) &&
                target === date2String(data.contract_date, 'YYYY/MM')
              ) {
                const isCreatedContract =
                  data.created_contract !== commonConstant.Icon.circle ?? false;
                let isSubCreatedContract = true;
                if (data.group.length > 0) {
                  for (
                    let dtGroup = 0;
                    dtGroup < data.group.length;
                    dtGroup++
                  ) {
                    if (
                      data.group[dtGroup].data.created_contract ===
                      commonConstant.Icon.circle
                    ) {
                      isSubCreatedContract = false;
                      break;
                    }
                  }
                }
                if (isCreatedContract && isSubCreatedContract) {
                  const distFolderName = String(
                    `${data.project_code} ${data.project_name}`,
                  );
                  // Refresh folder
                  deleteFolderByName(contractContainFolderId!, distFolderName);
                  // Create dist folder
                  const projectFolderId = checkAndCreatePathFolder(
                    contractContainFolderId!,
                    distFolderName,
                  );
                  const fileContract = handleDocumentContract(
                    data,
                    projectFolderId!,
                  );
                  const fileAcceptance = handleDocumentAcceptance(
                    data,
                    projectFolderId!,
                  );
                  if (
                    !isEmpty(fileContract.newFileId) &&
                    !isEmpty(fileContract.newPdfFileId) &&
                    !isEmpty(fileAcceptance.newFileId) &&
                    !isEmpty(fileAcceptance.newPdfFileId)
                  ) {
                    updateStatusCreatedContract(Number(item.row));
                  }
                  if (data.group.length > 0) {
                    for (const dataGroup of data.group) {
                      const fileAcceptance = handleDocumentAcceptance(
                        dataGroup.data,
                        projectFolderId!,
                      );
                      if (
                        !isEmpty(fileContract.newFileId) &&
                        !isEmpty(fileContract.newPdfFileId) &&
                        !isEmpty(fileAcceptance.newFileId) &&
                        !isEmpty(fileAcceptance.newPdfFileId)
                      ) {
                        updateStatusCreatedContract(Number(dataGroup.row));
                      }
                    }
                  }
                }
              }
            }
          }
          // Create invoice
          if (
            frmDocument === accountingConstant.Documents.both ||
            frmDocument === accountingConstant.Documents.iv
          ) {
            // Get billing contain folder ID
            const billingFolderId = getEnvConfig()?.BILLING_FOLDER_ID;
            const billingContainFolderPath =
              date2String(target, 'YYYY') + '/' + date2String(target, 'YYYYMM');
            const billingContainFolderId = checkAndCreatePathFolder(
              billingFolderId!,
              billingContainFolderPath,
            );
            handleSheetInvoice(
              sheetDataGroupby,
              target,
              billingContainFolderId!,
            );
          }
        }
      }
    } catch (err: any) {
      Logger.log(err);
      response.message = err.message;
      response.statusMessage = commonConstant.MessageStatus.error;
    } finally {
      lock.releaseLock();
    }
  } else {
    response.message = messageContants.common.lockExecute;
    response.statusMessage = commonConstant.MessageStatus.warning;
  }
  // Disable protection sheet
  disableProtectionSheet(getEnvConfig()?.PROJECT_LIST_SHEET_ID || '');
  return response;
};

/**
 * Handle document contract
 * @param data
 * @param folderId
 */
const handleDocumentContract = (
  data: sheetsType.IMainSpreadSheetProjectList & {
    group: sheetsType.ISheetDataObject[];
  },
  folderId: string,
) => {
  const lstFieldPattern = Object.values(docsConstant.FieldOfContract);
  const template = DriveApp.getFileById(
    getEnvConfig()?.CONTRACT_FORMAT_DOC_ID || '',
  );
  const fileName = `${data.project_code}-${data.project_name}-Contract`;
  // deleteDuplicateFile(folderId, fileName, true);
  const newFile = template.makeCopy(fileName, DriveApp.getFolderById(folderId));
  const newFileId = newFile.getId();
  const fileToEdit = DocumentApp.openById(newFileId);
  const docBody = fileToEdit.getBody();
  for (const field of lstFieldPattern) {
    let dataField = '';
    if (field === 'contract_date_vn') {
      dataField = dateLocale2String(
        data.contract_date,
        commonConstant.Locales.vi,
      ).toLowerCase();
    } else if (field === 'contract_date_en') {
      dataField = dateLocale2String(data.contract_date);
    } else if (field === 'delivery_date_vn') {
      dataField = dateLocale2String(
        data.delivery_date,
        commonConstant.Locales.vi,
      );
      if (data.group.length > 0) {
        for (const group of data.group) {
          const dataGroup: sheetsType.IMainSpreadSheetProjectList = group.data;
          dataField =
            dataField +
            '\n' +
            dateLocale2String(
              dataGroup.delivery_date,
              commonConstant.Locales.vi,
            );
        }
      }
    } else if (field === 'delivery_date_en') {
      dataField = 'The ' + dateLocale2String(data.delivery_date);
      if (data.group.length > 0) {
        for (const group of data.group) {
          const dataGroup: sheetsType.IMainSpreadSheetProjectList = group.data;
          dataField =
            dataField +
            '\n' +
            'The ' +
            dateLocale2String(dataGroup.delivery_date);
        }
      }
    } else if (field === 'fee_vn-billing_date_vn') {
      dataField = renderTextOfContractPrice(data['fee(\\)'], data.billing_date);
      if (data.group.length > 0) {
        for (const group of data.group) {
          const dataGroup: sheetsType.IMainSpreadSheetProjectList = group.data;
          dataField =
            dataField +
            '\n' +
            renderTextOfContractPrice(
              dataGroup['fee(\\)'],
              dataGroup.billing_date,
            );
        }
      }
    } else if (field === 'fee_en-billing_date_en') {
      dataField = renderTextOfContractPrice(
        data['fee(\\)'],
        data.billing_date,
        commonConstant.Locales.en,
      );
      if (data.group.length > 0) {
        for (const group of data.group) {
          const dataGroup: sheetsType.IMainSpreadSheetProjectList = group.data;
          dataField +=
            '\n' +
            renderTextOfContractPrice(
              dataGroup['fee(\\)'],
              dataGroup.billing_date,
              commonConstant.Locales.en,
            );
        }
      }
    } else {
      dataField = data[field].toString();
    }
    docBody.replaceText(formatFieldPattern(field), dataField);
  }
  fileToEdit.saveAndClose();
  const newPdfFileId = documentToPdf(folderId, newFileId);
  return {
    newFileId: newFileId,
    newPdfFileId: newPdfFileId,
  };
};

/**
 * Render text of contract price
 * @param fee
 * @param billing_date
 * @param lang
 * @returns
 */
const renderTextOfContractPrice = (
  fee: string,
  billing_date: string,
  lang = 'vi',
) => {
  if (lang === 'en') {
    return `${number(fee, 'YEN', true)} (as contract fee at ${date2String(
      billing_date,
    )})`;
  }
  return `${number(fee, 'Yên', true)} (thanh toán trước ngày ${date2String(
    billing_date,
    'DD/MM/YYYY',
  )})`;
};

/**
 * Handle document acceptance
 * @param data
 * @param folderId
 */
const handleDocumentAcceptance = (
  data: sheetsType.IMainSpreadSheetProjectList,
  folderId: string,
) => {
  const lstFieldPattern = Object.values(docsConstant.FieldOfAcceptance);
  const template = DriveApp.getFileById(
    getEnvConfig()?.ACCEPTANCE_FORMAT_DOC_ID || '',
  );
  const fileName = `${data.acceptance_code}-${data.project_name}-Acceptance`;
  // deleteDuplicateFile(folderId, fileName, true);
  const newFile = template.makeCopy(fileName, DriveApp.getFolderById(folderId));
  const newFileId = newFile.getId();
  const fileToEdit = DocumentApp.openById(newFileId);
  const docBody = fileToEdit.getBody();
  for (const field of lstFieldPattern) {
    let dataField = '';
    if (field === 'contract_date_vn') {
      dataField = dateLocale2String(
        data.contract_date,
        commonConstant.Locales.vi,
      ).toLowerCase();
    } else if (field === 'contract_date_en') {
      dataField = dateLocale2String(data.contract_date);
    } else if (field === 'delivery_date_vn') {
      dataField = dateLocale2String(
        data.delivery_date,
        commonConstant.Locales.vi,
      );
    } else if (field === 'delivery_date_en') {
      dataField = dateLocale2String(data.delivery_date);
    } else {
      dataField = data[field];
    }
    docBody.replaceText(formatFieldPattern(field), dataField);
  }
  fileToEdit.saveAndClose();
  const newPdfFileId = documentToPdf(folderId, newFileId);
  return {
    newFileId: newFileId,
    newPdfFileId: newPdfFileId,
  };
};

/**
 * Handle sheet invoice
 * @param datas
 * @param target
 * @param folderId
 */
const handleSheetInvoice = (
  datas: sheetsType.ISheetDataObject[],
  target: string,
  folderId: string,
) => {
  const renewData: sheetsType.ISheetDataObject[] = [];
  const lstBillingDate: Date[] = [];
  let maxBillingDate: Date | string = '';
  datas.map((item: sheetsType.ISheetDataObject) => {
    if (
      item.data.ordered === commonConstant.Icon.circle &&
      !isEmpty(item.data.billing_date) &&
      target === date2String(item.data.billing_date, 'YYYY/MM')
    ) {
      renewData.push(item);
      lstBillingDate.push(
        new Date(date2String(item.data.billing_date, 'YYYY-MM-DD')),
      );
    }
    if (item.data.group.length > 0) {
      for (const dataGroup of item.data.group) {
        if (
          dataGroup.data.ordered === commonConstant.Icon.circle &&
          !isEmpty(item.data.billing_date) &&
          target === date2String(dataGroup.data.billing_date, 'YYYY/MM')
        ) {
          renewData.push(dataGroup);
          lstBillingDate.push(
            new Date(date2String(dataGroup.data.billing_date, 'YYYY-MM-DD')),
          );
        }
      }
    }
  });
  if (renewData.length > 0) {
    maxBillingDate = lstBillingDate.reduce(
      (max, current) => (current > max ? current : max),
      lstBillingDate[0],
    );
    const issueDate = !isEmpty(maxBillingDate)
      ? date2String(maxBillingDate.toString(), 'YYYY/MM/DD')
      : '';
    let termOfPaymentLastDate: Date | string = '';
    let termOfPayment: Date | string = '';
    if (!isEmpty(issueDate)) {
      termOfPaymentLastDate = new Date(
        Number(date2String(issueDate, 'YYYY')),
        Number(date2String(issueDate, 'MM')) + 1,
        0,
      );
      if (
        isWeekend(termOfPaymentLastDate) ||
        isHoliday(termOfPaymentLastDate)
      ) {
        let termDate = termOfPaymentLastDate.getDate();
        if (termOfPaymentLastDate.getDay() === 0) {
          termDate = termDate - 2;
        }
        if (termOfPaymentLastDate.getDay() === 6) {
          termDate = termDate - 1;
        }
        termOfPaymentLastDate = new Date(
          termOfPaymentLastDate.getFullYear(),
          termOfPaymentLastDate.getMonth(),
          termDate,
        );
      }
      termOfPayment = date2String(
        termOfPaymentLastDate.toString(),
        'YYYY/MM/DD',
      );
    }
    const template = DriveApp.getFileById(
      getEnvConfig()?.INVOICE_FORMAT_SHEET_ID || '',
    );
    const fileName = `BWV_Invoice_BWJ_${date2String(issueDate, 'YYYYMMDD')}`;
    // Delete duplicate file
    deleteDuplicateFile(folderId, fileName, true);
    // Make copy template file
    const newFile = template.makeCopy(
      fileName,
      DriveApp.getFolderById(folderId),
    );
    const newFileId = newFile.getId();
    const DEFAULT_CONTENT = sheetsConstant.DefaultContentSheetInvoice.value;
    const COUNT_CONTENT = sheetsConstant.DefaultContentSheetInvoice.count;
    const NUM_BREAK_LINE =
      sheetsConstant.DefaultContentSheetInvoice.numberOfBreakLine;
    const countData = renewData.length > 15 ? COUNT_CONTENT * 2 : COUNT_CONTENT;
    if (countData > 0) {
      const sheetInvoice = getSheet(
        sheetsConstant.DefaultSheetInvoiceName.default,
        newFileId,
      );
      const sheetInvoiceStartPage = getSheet(
        sheetsConstant.DefaultSheetInvoiceName.startPage,
        newFileId,
      );
      const sheetInvoiceEndPage = getSheet(
        sheetsConstant.DefaultSheetInvoiceName.endPage,
        newFileId,
      );
      if (sheetInvoice) {
        // Binding data from sheet to document of header
        handleInvoiceHeader(sheetInvoice, issueDate, termOfPayment);
        if (countData > 15) {
          handleInvoiceHeader(sheetInvoiceStartPage!, issueDate, termOfPayment);
          handleInvoiceHeader(sheetInvoiceEndPage!, issueDate, termOfPayment);
        }
        // Insert row for sheet Invoice when data > 15 lines
        if (countData > 15) {
          let idxRowInsert = COUNT_CONTENT + 1;
          for (
            let countCellMaxLength = NUM_BREAK_LINE;
            countCellMaxLength < NUM_BREAK_LINE + COUNT_CONTENT;
            countCellMaxLength++
          ) {
            const sourceRange = sheetInvoice.getRange(
              `B${countCellMaxLength}:AG${countCellMaxLength}`,
            );
            sheetInvoice.insertRowAfter(countCellMaxLength);
            const countCellMaxLengthInsert = countCellMaxLength + 1;
            const targetRange = sheetInvoice.getRange(
              `B${countCellMaxLengthInsert}:AG${countCellMaxLengthInsert}`,
            );
            sourceRange.copyValuesToRange(
              sheetInvoice,
              targetRange.getColumn(),
              targetRange.getLastColumn(),
              targetRange.getRow(),
              targetRange.getLastRow(),
            );
            sourceRange.copyFormatToRange(
              sheetInvoice,
              targetRange.getColumn(),
              targetRange.getLastColumn(),
              targetRange.getRow(),
              targetRange.getLastRow(),
            );
            sheetInvoice
              .getRange(`B${countCellMaxLengthInsert}`)
              .setValue(idxRowInsert);
            idxRowInsert++;
          }
        }
        // Binding data from sheet to document of body
        let indexRow = 1;
        for (let i = 0; i < countData; i++) {
          const numberOfCell = DEFAULT_CONTENT + i;
          handleInvoiceBody(sheetInvoice, i, renewData, target, numberOfCell);
          if (countData > 15) {
            if (indexRow <= 15) {
              handleInvoiceBody(
                sheetInvoiceStartPage!,
                i,
                renewData,
                target,
                numberOfCell,
              );
            } else {
              const resetIdx = indexRow - 1 - COUNT_CONTENT;
              const numberOfCellEndPage = DEFAULT_CONTENT + resetIdx;
              handleInvoiceBody(
                sheetInvoiceEndPage!,
                i,
                renewData,
                target,
                numberOfCellEndPage,
              );
            }
          }
          indexRow++;
        }
        SpreadsheetApp.flush();
        let newPdfFileId;
        if (countData > 15) {
          newPdfFileId = combineSpreadSheetToPdf(newFileId, fileName, folderId);
        } else {
          const resultToPdf = sheetToPdf(newFileId, fileName, folderId);
          newPdfFileId = resultToPdf?.pdfFileId;
        }
        // Clean another Invoice sheet
        const newSheet = SpreadsheetApp.openById(newFileId);
        for (const sheet of newSheet.getSheets()) {
          if (
            sheet.getName() !== sheetsConstant.DefaultSheetInvoiceName.default
          ) {
            newSheet.deleteSheet(sheet);
          }
        }
        // Update created_iv when export document and pdf completed
        if (!isEmpty(newFileId) && !isEmpty(newPdfFileId)) {
          const sheetProjectList = getSheet(
            sheetsConstant.DefaultSheetName.name,
            getEnvConfig()?.PROJECT_LIST_SHEET_ID,
          );
          if (sheetProjectList) {
            let headerRows = getHeaderRows(
              sheetsConstant.DefaultSheetName.name,
              getEnvConfig()?.PROJECT_LIST_SHEET_ID,
            )[0];
            headerRows = headerRows.map((item: any) => {
              return item.replace(/\s+/g, '_').toLowerCase();
            });
            const objFieldOfProjectList = mapFieldWithLetter(headerRows);
            renewData.map((data) => {
              sheetProjectList
                .getRange(
                  data.row,
                  letterToColumn(objFieldOfProjectList.created_iv),
                )
                .setValue(commonConstant.Icon.circle);
            });
          }
        }
      }
    }
  }
};

/**
 * Update status created contract
 * @param row
 */
const updateStatusCreatedContract = (row: number) => {
  const sheetProjectList = getSheet(
    sheetsConstant.DefaultSheetName.name,
    getEnvConfig()?.PROJECT_LIST_SHEET_ID,
  );
  if (sheetProjectList) {
    let headerRows = getHeaderRows(
      sheetsConstant.DefaultSheetName.name,
      getEnvConfig()?.PROJECT_LIST_SHEET_ID,
    )[0];
    headerRows = headerRows.map((item: any) => {
      return item.replace(/\s+/g, '_').toLowerCase();
    });
    const objFieldOfProjectList = mapFieldWithLetter(headerRows);
    sheetProjectList
      .getRange(row, letterToColumn(objFieldOfProjectList.created_contract))
      .setValue(commonConstant.Icon.circle);
  }
};

/**
 * Handle invoice header
 * @param sheetInvoice
 * @param issueDate
 * @param termOfPayment
 */
const handleInvoiceHeader = (
  sheetInvoice: GoogleAppsScript.Spreadsheet.Sheet,
  issueDate: string,
  termOfPayment: string,
) => {
  const cellInvoiceNo = sheetsConstant.CellSheetInvoice.invoiceNo;
  const cellIssueDate = sheetsConstant.CellSheetInvoice.issueDate;
  const cellTermOfPayment = sheetsConstant.CellSheetInvoice.termOfPayment;
  sheetInvoice
    .getRange(cellInvoiceNo)
    .setValue(
      sheetInvoice
        .getRange(cellInvoiceNo)
        .getValue()
        .replace('yyyymmdd', date2String(issueDate, 'YYYYMMDD')),
    );
  if (
    sheetInvoice.getSheetName() !==
    sheetsConstant.DefaultSheetInvoiceName.endPage
  ) {
    sheetInvoice
      .getRange(cellIssueDate)
      .setValue(date2String(issueDate, 'MM/DD/YYYY'));
    sheetInvoice
      .getRange(cellTermOfPayment)
      .setValue(date2String(termOfPayment, 'MM/DD/YYYY'));
  }
};

/**
 * Handle invoice body
 * @param sheetInvoice
 * @param idxRow
 * @param renewData
 * @param target
 * @param numberOfCell
 */
const handleInvoiceBody = (
  sheetInvoice: GoogleAppsScript.Spreadsheet.Sheet,
  idxRow: number,
  renewData: any,
  target: string,
  numberOfCell: number,
) => {
  const cellMappings = {
    acceptanceCode: `C${numberOfCell}`,
    projectName: `H${numberOfCell}`,
    unitPrice: `R${numberOfCell}`,
    number: `V${numberOfCell}`,
    price: `AB${numberOfCell}`,
    numOrder: `B${numberOfCell}`,
    unit: `Z${numberOfCell}`,
  };

  const data = renewData[idxRow]?.data;
  const isOrdered =
    data?.ordered === '●' &&
    target === date2String(data?.billing_date, 'YYYY/MM');

  const setCellValue = (cell: string, value: any) => {
    return sheetInvoice.getRange(cell).setValue(value);
  };

  if (isOrdered) {
    setCellValue(cellMappings.acceptanceCode, data.acceptance_code);
    setCellValue(cellMappings.projectName, data.project_name);
    setCellValue(cellMappings.unitPrice, data['fee(\\)']);

    const numberValue = sheetInvoice.getRange(cellMappings.number).getValue();
    setCellValue(cellMappings.price, data['fee(\\)'] * numberValue);

    const subTotal = renewData.reduce(
      (accumulator: number, currentValue: any) => {
        return Math.ceil(accumulator + currentValue.data['fee(\\)']);
      },
      0,
    );

    const sheetName = sheetInvoice.getSheetName();
    if (
      sheetName === sheetsConstant.DefaultSheetInvoiceName.endPage ||
      sheetName === sheetsConstant.DefaultSheetInvoiceName.default
    ) {
      const cellSubtotalInRow =
        sheetName === sheetsConstant.DefaultSheetInvoiceName.endPage
          ? 'AB34'
          : 'AB49';
      const cellSubtotal =
        sheetName === sheetsConstant.DefaultSheetInvoiceName.endPage
          ? 'AB37'
          : 'AB52';
      const cellTotal =
        sheetName === sheetsConstant.DefaultSheetInvoiceName.endPage
          ? 'AB39'
          : 'AB54';
      setCellValue(`B${numberOfCell}`, idxRow + 1);
      setCellValue(cellSubtotalInRow, subTotal).setNumberFormat('¥#,##0');
      setCellValue(cellSubtotal, subTotal).setNumberFormat('¥#,##0');
      setCellValue(cellTotal, subTotal).setNumberFormat('¥#,##0');
    }

    if (
      sheetName === sheetsConstant.DefaultSheetInvoiceName.startPage ||
      sheetName === sheetsConstant.DefaultSheetInvoiceName.default
    ) {
      setCellValue('B13', subTotal).setNumberFormat('¥#,##0');
    }
  } else {
    for (const cell of Object.values(cellMappings)) {
      setCellValue(cell, '');
    }
  }
};

/**
 * Combine spread sheet to pdf
 * @param fileId
 * @param fileName
 * @param folderId
 */
const combineSpreadSheetToPdf = (
  fileId: string,
  fileName: string,
  folderId: string,
) => {
  const sourceSheetStartPage = getSheet(
    sheetsConstant.DefaultSheetInvoiceName.startPage,
    fileId,
  );
  const sourceSheetEndPage = getSheet(
    sheetsConstant.DefaultSheetInvoiceName.endPage,
    fileId,
  );

  const createAndConvertSheetToPdf = (
    sourceSheet: GoogleAppsScript.Spreadsheet.Sheet | null,
  ) => {
    if (!sourceSheet) return null;

    const newSpreadsheet = SpreadsheetApp.create(sourceSheet.getName());
    const newSheet = newSpreadsheet.getSheets()[0];
    const newSpreadsheetId = newSpreadsheet.getId();
    sourceSheet.copyTo(newSpreadsheet);
    newSpreadsheet.deleteSheet(newSheet);

    const resultToPdf = sheetToPdf(
      newSpreadsheetId,
      sourceSheet.getName(),
      folderId,
    );
    const pdfFileId = resultToPdf?.pdfFileId;

    if (pdfFileId) {
      DriveApp.getFileById(newSpreadsheetId).setTrashed(true);
      DriveApp.getFileById(pdfFileId).setTrashed(true);
    }

    return pdfFileId;
  };

  const pdfFileIdStartPage = createAndConvertSheetToPdf(sourceSheetStartPage);
  const pdfFileIdEndPage = createAndConvertSheetToPdf(sourceSheetEndPage);

  if (pdfFileIdStartPage && pdfFileIdEndPage) {
    return mergePDFs(
      [pdfFileIdStartPage, pdfFileIdEndPage],
      fileName,
      folderId,
    );
  }

  return null;
};

global.handleOutput = handleOutput;

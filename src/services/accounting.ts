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
  let maxBillingDate: Date | null = null;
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
  maxBillingDate = lstBillingDate.reduce(
    (max, current) => (current > max ? current : max),
    lstBillingDate[0],
  );
  const issueDate = date2String(maxBillingDate.toString(), 'YYYY/MM/DD');
  let termOfPaymentLastDate = new Date(
    Number(date2String(issueDate, 'YYYY')),
    Number(date2String(issueDate, 'MM')) + 1,
    0,
  );
  if (isWeekend(termOfPaymentLastDate) || isHoliday(termOfPaymentLastDate)) {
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
  const termOfPayment = date2String(
    termOfPaymentLastDate.toString(),
    'YYYY/MM/DD',
  );
  const template = DriveApp.getFileById(
    getEnvConfig()?.INVOICE_FORMAT_SHEET_ID || '',
  );
  const fileName = `BWV_Invoice_BWJ_${date2String(issueDate, 'YYYYMMDD')}`;
  // Delete duplicate file
  deleteDuplicateFile(folderId, fileName, true);
  // Make copy template file
  const newFile = template.makeCopy(fileName, DriveApp.getFolderById(folderId));
  const newFileId = newFile.getId();
  if (renewData.length > 0) {
    const sheetInvoice = getSheet('invoice', newFileId);
    if (sheetInvoice) {
      // Binding data from sheet to document of header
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
      sheetInvoice
        .getRange(cellIssueDate)
        .setValue(date2String(issueDate, 'MM/DD/YYYY'));
      sheetInvoice
        .getRange(cellTermOfPayment)
        .setValue(date2String(termOfPayment, 'MM/DD/YYYY'));
      const DEFAULT_CONTENT = sheetsConstant.DefaultContentSheetInvoice.value;
      const COUNT_CONTENT = sheetsConstant.DefaultContentSheetInvoice.count;
      // Binding data from sheet to document of body
      for (let i = 0; i < COUNT_CONTENT; i++) {
        const numberOfCell = DEFAULT_CONTENT + i;
        const cellAcceptanceCode = `${sheetsConstant.CellSheetInvoice.acceptanceCode}${numberOfCell}`;
        const cellProjectName = `${sheetsConstant.CellSheetInvoice.projectName}${numberOfCell}`;
        const cellUnitPrice = `${sheetsConstant.CellSheetInvoice.unitPrice}${numberOfCell}`;
        const cellNumber = `${sheetsConstant.CellSheetInvoice.number}${numberOfCell}`;
        const cellPrice = `${sheetsConstant.CellSheetInvoice.price}${numberOfCell}`;
        const cellNumOrder = `${sheetsConstant.CellSheetInvoice.numOrder}${numberOfCell}`;
        const cellUnit = `${sheetsConstant.CellSheetInvoice.unit}${numberOfCell}`;
        if (
          !isEmpty(renewData[i]) &&
          renewData[i].data.ordered === commonConstant.Icon.circle &&
          target === date2String(renewData[i].data.billing_date, 'YYYY/MM')
        ) {
          const data = renewData[i].data;
          sheetInvoice
            .getRange(cellAcceptanceCode)
            .setValue(data.acceptance_code);
          sheetInvoice.getRange(cellProjectName).setValue(data.project_name);
          sheetInvoice.getRange(cellUnitPrice).setValue(data['fee(\\)']);
          sheetInvoice
            .getRange(cellPrice)
            .setValue(
              data['fee(\\)'] * sheetInvoice.getRange(cellNumber).getValue(),
            );
        } else {
          sheetInvoice.getRange(cellAcceptanceCode).setValue('');
          sheetInvoice.getRange(cellProjectName).setValue('');
          sheetInvoice.getRange(cellUnitPrice).setValue('');
          sheetInvoice.getRange(cellPrice).setValue('');
          sheetInvoice.getRange(cellNumOrder).setValue('');
          sheetInvoice.getRange(cellNumber).setValue('');
          sheetInvoice.getRange(cellUnit).setValue('');
        }
      }
      SpreadsheetApp.flush();
      const newPdfFileId = sheetToPdf(newFileId, folderId, fileName);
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

global.handleOutput = handleOutput;

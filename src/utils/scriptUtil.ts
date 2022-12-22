import env from '../../config/env.js';
import { IEnvConfig } from '../interfaces/common';

/**
 * Save script properties
 */
export const saveScriptProperties = () => {
  try {
    const scriptProperties = PropertiesService.getScriptProperties();
    scriptProperties.setProperties({
      PROJECT_LIST_SHEET_ID: env.default.PROJECT_LIST_SHEET_ID,
      CONTRACT_FORMAT_DOC_ID: env.default.CONTRACT_FORMAT_DOC_ID,
      ACCEPTANCE_FORMAT_DOC_ID: env.default.ACCEPTANCE_FORMAT_DOC_ID,
      BWJ_CONTRACT_FOLDER_ID: env.default.BWJ_CONTRACT_FOLDER_ID,
      BILLING_FOLDER_ID: env.default.BILLING_FOLDER_ID,
      INVOICE_FORMAT_SHEET_ID: env.default.INVOICE_FORMAT_SHEET_ID,
    });
  } catch (err: any) {
    Logger.log(err);
  }
};

/**
 * Get environment config
 * @returns
 */
export const getEnvConfig = () => {
  try {
    const scriptProperties = PropertiesService.getScriptProperties();
    const config: IEnvConfig = {
      PROJECT_LIST_SHEET_ID:
        scriptProperties.getProperty('PROJECT_LIST_SHEET_ID') || '',
      CONTRACT_FORMAT_DOC_ID:
        scriptProperties.getProperty('CONTRACT_FORMAT_DOC_ID') || '',
      ACCEPTANCE_FORMAT_DOC_ID:
        scriptProperties.getProperty('ACCEPTANCE_FORMAT_DOC_ID') || '',
      BWJ_CONTRACT_FOLDER_ID:
        scriptProperties.getProperty('BWJ_CONTRACT_FOLDER_ID') || '',
      BILLING_FOLDER_ID:
        scriptProperties.getProperty('BILLING_FOLDER_ID') || '',
      INVOICE_FORMAT_SHEET_ID:
        scriptProperties.getProperty('INVOICE_FORMAT_SHEET_ID') || '',
    };
    return config;
  } catch (err: any) {
    Logger.log(err);
  }
};

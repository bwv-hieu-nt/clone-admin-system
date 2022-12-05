import { getEnvConfig } from './scriptUtil';

/**
 * Get document
 * @param docId
 * @returns
 */
export const getDocument = (docId: string) => {
  try {
    return DocumentApp.openById(docId);
  } catch (err) {
    Logger.log(err);
  }
};

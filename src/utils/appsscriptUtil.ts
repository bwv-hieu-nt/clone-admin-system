import { ScreenName } from '../constants';
import collectionFile from '../shared/collectionFile';

/**
 * Include template html by content
 * @param file
 * @param argObj
 * @returns
 */
export const include = (file: string, argObj = {}) => {
  const html = HtmlService.createTemplateFromFile(file);
  html.data = argObj;
  return html.evaluate().getContent();
};

/**
 * Render template html
 * @param file
 * @param title
 * @param argObj
 * @returns
 */
export const render = (file = null, title = '', argObj = {}) => {
  let initPage = 'views/layouts/master';
  if (file) {
    initPage = 'views/' + file;
  }
  const html = HtmlService.createTemplateFromFile(initPage);
  html.data = argObj;
  return html.evaluate().setTitle(title);
};

/**
 * Get content html
 * @param file
 * @returns
 */
export const getContent = (file: string) => {
  if (!file) {
    Logger.log(`${file} not found`);
    return;
  }
  return HtmlService.createHtmlOutputFromFile(file).getContent();
};

/**
 * Get view path file
 * Ex:
 * + url: screen=accounting - path: views/accounting/index
 * + url: screen=accounting/output - path: views/accounting/output
 *
 * @param screen
 * @returns
 */
export const getViewFile = (screen: string) => {
  let pathFile = null;
  switch (screen) {
    case ScreenName.dashboard:
      pathFile = 'views/dashboard/index';
      break;
    case ScreenName.accounting:
      pathFile = 'views/accounting/index';
      break;
    default:
      pathFile = 'views/dashboard/index';
  }
  return pathFile;
};

/**
 * Get url
 * @returns
 */
export const getUrl = () => {
  return ScriptApp.getService().getUrl();
};

/**
 * Collect files css
 * @param screen
 * @returns
 */
export const collectStyleCss = (screen: string) => {
  let collections: Array<string> = [];
  switch (screen) {
    case ScreenName.dashboard:
      collections = collectionFile.css.dashboard;
      break;
    case ScreenName.accounting:
      collections = collectionFile.css.accounting;
      break;
  }
  return collections;
};

/**
 * Collect files js
 * @param screen
 * @returns
 */
export const collectScriptJs = (screen: string) => {
  let collections: Array<string> = [];
  switch (screen) {
    case ScreenName.dashboard:
      collections = collectionFile.js.dashboard;
      break;
    case ScreenName.accounting:
      collections = collectionFile.js.accounting;
      break;
  }
  return collections;
};

/**
 * Stack files css
 * @param collections
 * @returns
 */
export const stackCss = (collections: Array<string>) => {
  const stack = mapContentToStack(collections);
  return stack;
};

/**
 * Stack files js
 * @param collections
 * @returns
 */
export const stackJs = (collections: Array<string>) => {
  const stack = mapContentToStack(collections);
  return stack;
};

/**
 * Map content to stack
 * @param collections
 * @returns
 */
const mapContentToStack = (collections: Array<string>) => {
  let stack = '';
  collections.map((collect) => {
    stack += getContent(collect);
  });
  return stack;
};

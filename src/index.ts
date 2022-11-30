/* eslint-disable no-unused-vars */
import { ScreenName } from './constants';
import { toUpperCaseFirstLetter } from './utils/valueUtil';

const doGet = (e: any) => {
  const html = HtmlService.createTemplateFromFile('views/layouts/master');
  html.data = {
    viewFile: getViewFile(e.parameter.screen),
    title: toUpperCaseFirstLetter(e.parameter.screen),
  };
  return html.evaluate();
};

const include = (file: string) => {
  return HtmlService.createHtmlOutputFromFile(file).getContent();
};

const render = (file = null, title = '', argObj = {}) => {
  let initPage = 'views/layouts/master';
  if (file) {
    initPage = 'views/' + file;
  }
  const html = HtmlService.createTemplateFromFile(initPage);
  html.data = argObj;
  return html.evaluate().setTitle(title);
};

const content = (file: string) => {
  if (!file) {
    Logger.log('Page not found!');
  }
  return HtmlService.createHtmlOutputFromFile(file).getContent();
};

const getViewFile = (screen: string) => {
  let file = null;
  switch (screen) {
    case ScreenName.dashboard:
      file = 'views/dashboard/index';
      break;
    case ScreenName.accounting:
      file = 'views/accounting/output';
      break;
    default:
      file = 'views/dashboard/index';
  }
  return file;
};

global.doGet = doGet;
global.include = include;
global.render = render;
global.content = content;
global.getViewFile = getViewFile;

/* eslint-disable no-unused-vars */
import { ScreenName } from './constants/common';
import {
  collectScriptJs,
  collectStyleCss,
  getContent,
  getUrl,
  getViewFile,
  include,
  render,
  stackCss,
  stackJs,
} from './utils/appsscriptUtil';
import { saveScriptProperties } from './utils/scriptUtil';
import { isEmpty, toUpperCaseFirstLetter } from './utils/valueUtil';

const doGet = (e: any) => {
  saveScriptProperties();
  const html = HtmlService.createTemplateFromFile('views/layouts/master');
  const screen = checkRoute(e.parameter.screen);
  html.data = {
    viewFile: getViewFile(e.parameter.screen),
    originalTitle: screen,
    title: toUpperCaseFirstLetter(screen),
    collectionStyleCss: collectStyleCss(screen),
    collectionScriptJs: collectScriptJs(screen),
  };
  return html.evaluate();
};

/**
 * Generate breadcrumb
 * Ex: path: views/accounting/index - breadcrumb: Home / Accounting
 * @param viewFile
 * @returns
 */
const breadcrumb = (viewFile: string) => {
  const output = HtmlService.createHtmlOutput(
    '<li class="breadcrumb-item"><span class="fw-bold">Home</span></li>',
  );
  if (viewFile) {
    const lstView = viewFile.split('/');
    lstView.map((view: string, idx: number) => {
      if (view === 'views' || view === 'index') {
        /* empty */
      } else if (lstView.length - 1 === idx) {
        output.append(
          `<li class="breadcrumb-item text-capitalize active"><span>${view}</span></li>`,
        );
      } else {
        output.append(
          `<li class="breadcrumb-item text-capitalize"><span>${view}</span></li>`,
        );
      }
    });
  }
  return output.getContent();
};

/**
 * Check router
 * @param screen
 * @returns
 */
const checkRoute = (screen: string) => {
  let outputScreen = '';
  if (isEmpty(screen)) {
    outputScreen = 'dashboard';
  } else if (Object.values(ScreenName).includes(<ScreenName>screen)) {
    outputScreen = screen;
  } else {
    outputScreen = '404';
  }
  return outputScreen;
};

global.doGet = doGet;
global.include = include;
global.render = render;
global.getContent = getContent;
global.getViewFile = getViewFile;
global.getUrl = getUrl;
global.breadcrumb = breadcrumb;
global.stackCss = stackCss;
global.stackJs = stackJs;

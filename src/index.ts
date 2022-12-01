/* eslint-disable no-unused-vars */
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
import { toUpperCaseFirstLetter } from './utils/valueUtil';

const doGet = (e: any) => {
  saveScriptProperties();
  const html = HtmlService.createTemplateFromFile('views/layouts/master');
  html.data = {
    viewFile: getViewFile(e.parameter.screen),
    title: toUpperCaseFirstLetter(
      e.parameter.screen ? e.parameter.screen : 'dashboard',
    ),
    collectionStyleCss: collectStyleCss(e.parameter.screen),
    collectionScriptJs: collectScriptJs(e.parameter.screen),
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
    '<li class="breadcrumb-item"><span>Home</span></li>',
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

global.doGet = doGet;
global.include = include;
global.render = render;
global.getContent = getContent;
global.getViewFile = getViewFile;
global.getUrl = getUrl;
global.breadcrumb = breadcrumb;
global.stackCss = stackCss;
global.stackJs = stackJs;

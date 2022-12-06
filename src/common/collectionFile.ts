import { ScreenName } from '../constants';

export default {
  css: {
    [ScreenName.dashboard]: [],
    [ScreenName.accounting]: [],
  },
  js: {
    [ScreenName.dashboard]: [],
    [ScreenName.accounting]: ['public/js/admin/accounting/index.js'],
  },
};

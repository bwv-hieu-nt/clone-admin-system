export interface ISheetDataObject {
  row: number;
  data: any;
}

export interface IMainSpreadSheetProjectList {
  'no': string | number;
  'project_code': string | number;
  'vn_pj_code': string | number;
  'enduser': string;
  'project_name': string;
  'service_code': string | number;
  'branch_code': string | number;
  'acceptance_code': string;
  'ordered'?: string;
  'created_contract'?: string;
  'created_iv'?: string;
  'contract_date': string;
  'delivery_date': string;
  'billing_date': string;
  'fee(\\)': string;
  'rate'?: string;
}

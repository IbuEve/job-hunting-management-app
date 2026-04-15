// ============================================================
// spreadsheet.gs - スプレッドシート操作
// ============================================================

function getSheet(senkouType) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  return ss.getSheetByName(senkouType);
}

// 企業一覧を取得
function getCompanies(senkouType) {
  const sheet = getSheet(senkouType);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const data = sheet.getRange(2, 1, lastRow - 1, COL.COMPANY_NAME).getValues();
  return data
    .filter(row => row[COL.COMPANY_NAME - 1] !== '')
    .map(row => ({
      id:   row[COL.COMPANY_ID - 1],
      name: row[COL.COMPANY_NAME - 1],
    }));
}

// 企業の行データを取得
function getCompanyRow(senkouType, companyId) {
  const sheet = getSheet(senkouType);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  const data = sheet.getRange(2, 1, lastRow - 1, COL.UPDATED_AT).getValues();
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][COL.COMPANY_ID - 1]) === String(companyId)) {
      return { rowIndex: i + 2, data: data[i] };
    }
  }
  return null;
}

// 新規企業を登録
function registerCompany(params) {
  const sheet = getSheet(params.senkou_type);
  const lastRow = sheet.getLastRow();

  // 企業IDを採番（3桁ゼロ埋め）
  const newId = String(lastRow).padStart(3, '0');

  const now = new Date();
  const newRow = new Array(COL.UPDATED_AT).fill('');
  newRow[COL.COMPANY_ID - 1]   = newId;
  newRow[COL.COMPANY_NAME - 1] = params.company_name;
  newRow[COL.MYPAGE_ID - 1]    = params.mypage_id   || '';
  newRow[COL.MYPAGE_LINK - 1]  = params.mypage_link || '';
  newRow[COL.INDUSTRY - 1]     = params.industry;
  newRow[COL.PREFERENCE - 1]   = params.preference;
  newRow[COL.STATUS - 1]       = params.status;
  newRow[COL.MEMO - 1]         = params.memo || '';
  newRow[COL.CREATED_AT - 1]   = now;
  newRow[COL.UPDATED_AT - 1]   = now;

  sheet.appendRow(newRow);
  return { success: true, company_id: newId };
}

// 締切・日程を追加
function addSchedule(params) {
  const result = getCompanyRow(params.senkou_type, params.company_id);
  if (!result) return { success: false, message: '企業が見つかりませんでした' };

  const sheet = getSheet(params.senkou_type);
  const scheduleType = MASTER.SCHEDULE_TYPES.find(s => s.label === params.schedule_type);
  if (!scheduleType) return { success: false, message: '種別が不正です' };

  sheet.getRange(result.rowIndex, scheduleType.colDate).setValue(new Date(params.date));
  if (scheduleType.colResult !== null) {
    sheet.getRange(result.rowIndex, scheduleType.colResult).setValue('結果待ち');
  }
  sheet.getRange(result.rowIndex, COL.UPDATED_AT).setValue(new Date());

  if (params.schedule_type === 'WEBテスト締切' && params.web_type) {
    sheet.getRange(result.rowIndex, COL.WEB_TYPE).setValue(params.web_type);
  }

  // カレンダーに登録
  const companyName = result.data[COL.COMPANY_NAME - 1];
  let calTitle = `${companyName}: ${scheduleType.calLabel}`;
  if (params.schedule_type === 'WEBテスト締切' && params.web_type) {
    calTitle = `${companyName}: WEBテスト (${params.web_type}) 〆切`;
  }
  addCalendarEvent(calTitle, new Date(params.date));

  return { success: true };
}

// 結果を更新
function updateResult(params) {
  const result = getCompanyRow(params.senkou_type, params.company_id);
  if (!result) return { success: false, message: '企業が見つかりませんでした' };

  const sheet = getSheet(params.senkou_type);
  const stage = MASTER.RESULT_STAGES.find(s => s.label === params.schedule_type);
  if (!stage) return { success: false, message: '種別が不正です' };

  sheet.getRange(result.rowIndex, stage.colResult).setValue(params.result);
  sheet.getRange(result.rowIndex, COL.STATUS).setValue(params.status);
  if (params.memo) {
    sheet.getRange(result.rowIndex, COL.MEMO).setValue(params.memo);
  }
  sheet.getRange(result.rowIndex, COL.UPDATED_AT).setValue(new Date());

  return { success: true };
}

// マスターデータをフロントに渡す
function getMasterData() {
  return MASTER;
}

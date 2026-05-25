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

  // 企業IDを採番（既存の最大IDをインクリメント、行削除があっても重複しない）
  let maxId = 0;
  if (lastRow >= 2) {
    const ids = sheet.getRange(2, COL.COMPANY_ID, lastRow - 1, 1).getValues();
    ids.forEach(([id]) => {
      const num = parseInt(id, 10);
      if (!isNaN(num) && num > maxId) maxId = num;
    });
  }
  const newId = String(maxId + 1).padStart(3, '0');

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
    sheet.getRange(result.rowIndex, scheduleType.colResult).setValue('未実施');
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

// イベントを登録
function registerEvent(params) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(EVENT_SHEET_NAME);
  if (!sheet) return { success: false, message: 'イベントシートが見つかりません。initializeEventSheet() を実行してください。' };

  const lastRow = sheet.getLastRow();
  let maxEventId = 0;
  if (lastRow >= 2) {
    const ids = sheet.getRange(2, EVENT_COL.EVENT_ID, lastRow - 1, 1).getValues();
    ids.forEach(([id]) => {
      const num = parseInt(id, 10);
      if (!isNaN(num) && num > maxEventId) maxEventId = num;
    });
  }
  const newId = String(maxEventId + 1).padStart(3, '0');

  const startDate = new Date(params.start_dt);
  const endDate   = params.end_dt ? new Date(params.end_dt) : null;

  const newRow = new Array(EVENT_COL.CREATED_AT).fill('');
  newRow[EVENT_COL.EVENT_ID   - 1] = newId;
  newRow[EVENT_COL.EVENT_NAME - 1] = params.event_name;
  newRow[EVENT_COL.COMPANY    - 1] = params.company    || '';
  newRow[EVENT_COL.START_DT   - 1] = startDate;
  newRow[EVENT_COL.END_DT     - 1] = endDate || '';
  newRow[EVENT_COL.URL        - 1] = params.url        || '';
  newRow[EVENT_COL.LOCATION   - 1] = params.location   || '';
  newRow[EVENT_COL.MEMO       - 1] = params.memo       || '';
  newRow[EVENT_COL.CREATED_AT - 1] = new Date();

  sheet.appendRow(newRow);

  // カレンダーに登録
  const calTitle = params.company
    ? `${params.company}: ${params.event_name}`
    : params.event_name;
  const description = params.url ? `URL: ${params.url}` : '';
  addTimedCalendarEvent(calTitle, startDate, endDate, params.location || '', description);

  return { success: true, event_id: newId };
}

// インターン日程を登録（複数日程を一括登録）
function registerInternSchedule(params) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(INTERN_SHEET_NAME);
  if (!sheet) return { success: false, message: 'インターン日程シートが見つかりません。initializeInternSheet() を実行してください。' };

  // 一括登録前に現在の最大IDを取得
  const internLastRow = sheet.getLastRow();
  let maxInternId = 0;
  if (internLastRow >= 2) {
    const ids = sheet.getRange(2, INTERN_COL.SCHEDULE_ID, internLastRow - 1, 1).getValues();
    ids.forEach(([id]) => {
      const num = parseInt(id, 10);
      if (!isNaN(num) && num > maxInternId) maxInternId = num;
    });
  }

  const results = [];
  params.schedules.forEach(schedule => {
    maxInternId += 1;
    const newId = String(maxInternId).padStart(3, '0');
    const startDate = new Date(schedule.start_date);
    const endDate   = new Date(schedule.end_date);

    const newRow = new Array(INTERN_COL.CREATED_AT).fill('');
    newRow[INTERN_COL.SCHEDULE_ID - 1] = newId;
    newRow[INTERN_COL.COMPANY     - 1] = params.company;
    newRow[INTERN_COL.SENKOU_TYPE - 1] = params.senkou_type;
    newRow[INTERN_COL.START_DATE  - 1] = startDate;
    newRow[INTERN_COL.END_DATE    - 1] = endDate;
    newRow[INTERN_COL.MEMO        - 1] = schedule.memo || '';
    newRow[INTERN_COL.CREATED_AT  - 1] = new Date();

    sheet.appendRow(newRow);

    const calTitle = `${params.company}: インターン(仮)`;
    addInternCalendarEvent(calTitle, startDate, endDate);

    results.push(newId);
  });

  return { success: true, ids: results };
}

// マスターデータをフロントに渡す（マスターシートから動的に読み込む）
function getMasterData() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const masterSheet = ss.getSheetByName(MASTER_SHEET_NAME);
  const values = masterSheet.getDataRange().getValues();

  // 1行目はヘッダーなので除外し、列ごとに空白を取り除いて配列化
  function readCol(colIdx) {
    return values.slice(1).map(row => row[colIdx]).filter(v => v !== '');
  }

  return {
    INDUSTRIES:     readCol(MASTER_COL.INDUSTRY   - 1),
    PREFERENCES:    readCol(MASTER_COL.PREFERENCE - 1),
    STATUSES:       readCol(MASTER_COL.STATUS     - 1),
    RESULTS:        readCol(MASTER_COL.RESULT     - 1),
    WEB_TYPES:      readCol(MASTER_COL.WEB_TYPE   - 1),
    // 以下は構造的なデータなのでconfig.gsから取得
    SENKOU_TYPES:   MASTER.SENKOU_TYPES,
    SCHEDULE_TYPES: MASTER.SCHEDULE_TYPES,
    RESULT_STAGES:  MASTER.RESULT_STAGES,
  };
}

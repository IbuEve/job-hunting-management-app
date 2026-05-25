// ============================================================
// init.gs - 初期化スクリプト（最初に1回だけ実行する）
// ============================================================

function initializeSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  // 1. マスターシートを作成・初期化
  const masterSheet = initializeMasterSheet(ss);

  // 2. データシートを作成・初期化
  const HEADERS = [
    '企業ID', '企業名', 'マイページID', 'マイページリンク', '業界', '志望度', '選考状況',
    '申し込み締切',
    'ES締切', 'ES結果',
    'WEBテスト締切', 'WEBテスト種類', 'WEBテスト結果',
    'GD日程', 'GD結果',
    '1次面接日程', '1次面接結果',
    '2次面接日程', '2次面接結果',
    '3次面接日程', '3次面接結果',
    '備考', '登録日時', '最終更新日時',
  ];

  Object.values(SHEET_NAMES).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }

    // ヘッダー行
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setValues([HEADERS]);
    headerRange.setBackground('#4a4a4a');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    headerRange.setHorizontalAlignment('center');

    sheet.setFrozenRows(1);

    // 列幅
    sheet.setColumnWidth(1,  80);  // 企業ID
    sheet.setColumnWidth(2,  150); // 企業名
    sheet.setColumnWidth(3,  120); // マイページID
    sheet.setColumnWidth(4,  200); // マイページリンク
    sheet.setColumnWidth(5,  150); // 業界
    sheet.setColumnWidth(6,  70);  // 志望度
    sheet.setColumnWidth(7,  130); // 選考状況

    // マスターシート参照のドロップダウンを設定
    setSheetValidations(sheet, masterSheet);

    Logger.log(`シート「${name}」を初期化しました`);
  });

  // 3. イベントシートを作成・初期化
  initializeEventSheet(ss);

  // 4. インターン日程シートを作成・初期化
  initializeInternSheet(ss);

  // 5. デフォルトシートを削除
  const defaultSheet = ss.getSheetByName('シート1');
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }

  SpreadsheetApp.getUi().alert('初期化が完了しました！');
}

// マスターシートを作成・初期値を投入する
function initializeMasterSheet(ss) {
  let sheet = ss.getSheetByName(MASTER_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(MASTER_SHEET_NAME);
  }
  sheet.clearContents();

  // ヘッダー
  const headers = ['業界', '志望度', '選考状況', '結果', 'WEBテスト種類'];
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground('#2563eb');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');

  // 各列のデータを投入（行数が異なるので列ごとに書き込む）
  const lists = [
    MASTER.INDUSTRIES,
    MASTER.PREFERENCES,
    MASTER.STATUSES,
    MASTER.RESULTS,
    MASTER.WEB_TYPES,
  ];
  lists.forEach((list, colIdx) => {
    sheet.getRange(2, colIdx + 1, list.length, 1).setValues(list.map(v => [v]));
  });

  // 列幅
  sheet.setColumnWidth(1, 180); // 業界
  sheet.setColumnWidth(2, 80);  // 志望度
  sheet.setColumnWidth(3, 130); // 選考状況
  sheet.setColumnWidth(4, 100); // 結果
  sheet.setColumnWidth(5, 130); // WEBテスト種類

  sheet.setFrozenRows(1);

  Logger.log('マスターシートを初期化しました');
  return sheet;
}

// イベントシートを作成・初期化する（単体でも呼び出し可能）
function initializeEventSheet(ss) {
  if (!ss) ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  let sheet = ss.getSheetByName(EVENT_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(EVENT_SHEET_NAME);
  }

  const EVENT_HEADERS = [
    'イベントID', 'イベント名', '企業名', '開始日時', '終了日時', 'URL', '場所', '備考', '登録日時',
  ];

  const headerRange = sheet.getRange(1, 1, 1, EVENT_HEADERS.length);
  headerRange.setValues([EVENT_HEADERS]);
  headerRange.setBackground('#4a4a4a');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');

  sheet.setFrozenRows(1);

  sheet.setColumnWidth(1, 90);  // イベントID
  sheet.setColumnWidth(2, 200); // イベント名
  sheet.setColumnWidth(3, 150); // 企業名
  sheet.setColumnWidth(4, 160); // 開始日時
  sheet.setColumnWidth(5, 160); // 終了日時
  sheet.setColumnWidth(6, 250); // URL
  sheet.setColumnWidth(7, 150); // 場所
  sheet.setColumnWidth(8, 200); // 備考
  sheet.setColumnWidth(9, 160); // 登録日時

  Logger.log(`シート「${EVENT_SHEET_NAME}」を初期化しました`);
  return sheet;
}

// インターン日程シートを作成・初期化する（単体でも呼び出し可能）
function initializeInternSheet(ss) {
  if (!ss) ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  let sheet = ss.getSheetByName(INTERN_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(INTERN_SHEET_NAME);
  }

  const INTERN_HEADERS = [
    '日程ID', '企業名', '選考種類', '開始日', '終了日', '備考', '登録日時',
  ];

  const headerRange = sheet.getRange(1, 1, 1, INTERN_HEADERS.length);
  headerRange.setValues([INTERN_HEADERS]);
  headerRange.setBackground('#4a4a4a');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');

  sheet.setFrozenRows(1);

  sheet.setColumnWidth(1, 80);  // 日程ID
  sheet.setColumnWidth(2, 150); // 企業名
  sheet.setColumnWidth(3, 120); // 選考種類
  sheet.setColumnWidth(4, 120); // 開始日
  sheet.setColumnWidth(5, 120); // 終了日
  sheet.setColumnWidth(6, 200); // 備考
  sheet.setColumnWidth(7, 160); // 登録日時

  Logger.log(`シート「${INTERN_SHEET_NAME}」を初期化しました`);
  return sheet;
}

// データシートの各列にマスターシート参照のドロップダウンを設定する
function setSheetValidations(dataSheet, masterSheet) {
  const DATA_ROWS = 999; // ヘッダー行以外の全行に適用

  function makeRule(masterColIdx) {
    // マスターシートの該当列（行2から最大200行）を参照
    const range = masterSheet.getRange(2, masterColIdx, 200, 1);
    return SpreadsheetApp.newDataValidation()
      .requireValueInRange(range, true) // true = ドロップダウン表示
      .setAllowInvalid(true)            // 手入力も許可
      .build();
  }

  dataSheet.getRange(2, COL.INDUSTRY,   DATA_ROWS, 1).setDataValidation(makeRule(MASTER_COL.INDUSTRY));
  dataSheet.getRange(2, COL.PREFERENCE, DATA_ROWS, 1).setDataValidation(makeRule(MASTER_COL.PREFERENCE));
  dataSheet.getRange(2, COL.STATUS,     DATA_ROWS, 1).setDataValidation(makeRule(MASTER_COL.STATUS));
  dataSheet.getRange(2, COL.WEB_TYPE,   DATA_ROWS, 1).setDataValidation(makeRule(MASTER_COL.WEB_TYPE));

  const resultRule = makeRule(MASTER_COL.RESULT);
  [
    COL.ES_RESULT,
    COL.WEB_RESULT,
    COL.GD_RESULT,
    COL.INTERVIEW1_RESULT,
    COL.INTERVIEW2_RESULT,
    COL.INTERVIEW3_RESULT,
  ].forEach(col => {
    dataSheet.getRange(2, col, DATA_ROWS, 1).setDataValidation(resultRule);
  });
}

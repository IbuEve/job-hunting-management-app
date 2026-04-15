# 就活選考管理システム セットアップガイド

## 全体の流れ

```
STEP 1: スプレッドシートを作成
STEP 2: GASプロジェクトを作成
STEP 3: ファイル構成を作成
STEP 4: コードを貼り付ける
STEP 5: 初期化スクリプトを実行
STEP 6: Webアプリとしてデプロイ
STEP 7: 動作確認
```

---

## STEP 1: スプレッドシートを作成

1. [Google Drive](https://drive.google.com) を開く
2. 「新規」→「Googleスプレッドシート」をクリック
3. ファイル名を **「就活選考管理」** に変更する
4. URLの `https://docs.google.com/spreadsheets/d/XXXXXXXXXX/edit` の `XXXXXXXXXX` の部分をメモしておく（スプレッドシートID）

> ⚠️ シートの作成・ヘッダー設定は STEP 5 の初期化スクリプトが自動でやるので、ここでは何も触らなくてOK。

---

## STEP 2: GASプロジェクトを作成

1. スプレッドシートを開いた状態で「拡張機能」→「Apps Script」をクリック
2. GASエディタが開く
3. プロジェクト名を **「就活選考管理」** に変更する（左上のタイトル部分をクリック）

---

## STEP 3: ファイル構成を作成

GASエディタの左サイドバーで以下のファイルを作成する。

```
main.gs          ← 最初からある「コード.gs」をリネーム
config.gs        ← 新規作成
spreadsheet.gs   ← 新規作成
calendar.gs      ← 新規作成
init.gs          ← 新規作成
index.html       ← 新規作成（HTMLファイル）
```

### ファイルの追加・リネーム方法

- リネーム: ファイル名の右にある「︙」→「名前を変更」
- `.gs` ファイル追加: 左サイドバーの「ファイル」横の「＋」→「スクリプト」→ファイル名を入力
- `.html` ファイル追加: 左サイドバーの「ファイル」横の「＋」→「HTML」→ `index` と入力

---

## STEP 4: コードを貼り付ける

### config.gs

> ⚠️ **`SPREADSHEET_ID` だけ自分の環境に合わせて書き換えてください**

```javascript
// ============================================================
// config.gs - 設定ファイル（自分の環境に合わせて変更する）
// ============================================================

const CONFIG = {
  // スプレッドシートID（URLの /d/XXXXXXXXXX/ の部分）
  SPREADSHEET_ID: 'ここにスプレッドシートIDを貼り付ける',

  // カレンダーID（メインカレンダーは "primary" でOK）
  CALENDAR_ID: 'primary',

  // リマインダー（分単位）: 1440 = 1日前
  REMINDER_MINUTES: 1440,
};

// データシート名
const SHEET_NAMES = {
  SPRING_SUMMER: '春夏インターン',
  AUTUMN_WINTER: '秋冬インターン',
  HONSENKOU:     '本選考',
};

// マスターシート名
const MASTER_SHEET_NAME = 'マスター';

// マスターシートの列番号（1始まり）
const MASTER_COL = {
  INDUSTRY:   1, // A: 業界
  PREFERENCE: 2, // B: 志望度
  STATUS:     3, // C: 選考状況
  RESULT:     4, // D: 結果
  WEB_TYPE:   5, // E: WEBテスト種類
};

// 列番号（1始まり）
const COL = {
  COMPANY_ID:        1,  // A: 企業ID
  COMPANY_NAME:      2,  // B: 企業名
  MYPAGE_ID:         3,  // C: マイページID
  MYPAGE_LINK:       4,  // D: マイページリンク
  INDUSTRY:          5,  // E: 業界
  PREFERENCE:        6,  // F: 志望度
  STATUS:            7,  // G: 選考状況
  APPLY_DEADLINE:    8,  // H: 申し込み締切
  ES_DEADLINE:       9,  // I: ES締切
  ES_RESULT:         10, // J: ES結果
  WEB_DEADLINE:      11, // K: WEBテスト締切
  WEB_TYPE:          12, // L: WEBテスト種類
  WEB_RESULT:        13, // M: WEBテスト結果
  GD_DATE:           14, // N: GD日程
  GD_RESULT:         15, // O: GD結果
  INTERVIEW1_DATE:   16, // P: 1次面接日程
  INTERVIEW1_RESULT: 17, // Q: 1次面接結果
  INTERVIEW2_DATE:   18, // R: 2次面接日程
  INTERVIEW2_RESULT: 19, // S: 2次面接結果
  INTERVIEW3_DATE:   20, // T: 3次面接日程
  INTERVIEW3_RESULT: 21, // U: 3次面接結果
  MEMO:              22, // V: 備考
  CREATED_AT:        23, // W: 登録日時
  UPDATED_AT:        24, // X: 最終更新日時
};

// マスターデータ（初期値 / 構造定義）
const MASTER = {
  SENKOU_TYPES: ['春夏インターン', '秋冬インターン', '本選考'],

  INDUSTRIES: [
    '製薬', '総合商社', '外資系コンサル', '外資系メーカー', '外資系投資銀行',
    '銀行', '証券', '保険', 'その他金融', 'テレビ・新聞', '広告', '出版・印刷',
    '不動産', '国内コンサル', '情報通信', '専門商社', '政府系機関',
    '自動車・機械', '電機', '精密', '化学', '他の素材', '食品',
    '化粧品・生活', 'インフラ', '建設', 'エンタメ', '人材・教育',
    '旅行・ホテル・サービス', '官公庁', 'その他',
  ],

  STATUSES: [
    '申し込み済', 'ES提出済', 'WEBテスト済', 'GD結果待ち',
    '1次結果待ち', '2次結果待ち', '3次結果待ち', '合格', '不合格',
  ],

  RESULTS: ['結果待ち', '合格', '不合格', 'なし'],

  WEB_TYPES: ['SPI', 'ENG', '玉手箱', 'GAB', 'TG-WEB', 'その他'],

  PREFERENCES: ['高', '中', '低'],

  // 締切・日程追加で使用（colResult: null の場合は結果列なし）
  SCHEDULE_TYPES: [
    { label: '申し込み締切', colDate: 8,  colResult: null, calLabel: '申し込み〆切',   hasWebType: false },
    { label: 'ES締切',        colDate: 9,  colResult: 10,   calLabel: 'ES 〆切',        hasWebType: false },
    { label: 'WEBテスト締切', colDate: 11, colResult: 13,   calLabel: 'WEBテスト 〆切', hasWebType: true  },
    { label: 'GD日程',        colDate: 14, colResult: 15,   calLabel: 'GD',              hasWebType: false },
    { label: '1次面接日程',   colDate: 16, colResult: 17,   calLabel: '1次面接',         hasWebType: false },
    { label: '2次面接日程',   colDate: 18, colResult: 19,   calLabel: '2次面接',         hasWebType: false },
    { label: '3次面接日程',   colDate: 20, colResult: 21,   calLabel: '3次面接',         hasWebType: false },
  ],

  // 結果更新で使用
  RESULT_STAGES: [
    { label: 'ES',        colResult: 10 },
    { label: 'WEBテスト', colResult: 13 },
    { label: 'GD',        colResult: 15 },
    { label: '1次面接',   colResult: 17 },
    { label: '2次面接',   colResult: 19 },
    { label: '3次面接',   colResult: 21 },
  ],
};
```

---

### init.gs

```javascript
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

  // 3. デフォルトシートを削除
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

  // 各列のデータを投入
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

// データシートの各列にマスターシート参照のドロップダウンを設定する
function setSheetValidations(dataSheet, masterSheet) {
  const DATA_ROWS = 999;

  function makeRule(masterColIdx) {
    const range = masterSheet.getRange(2, masterColIdx, 200, 1);
    return SpreadsheetApp.newDataValidation()
      .requireValueInRange(range, true)
      .setAllowInvalid(true)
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
```

---

### spreadsheet.gs

```javascript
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

// マスターデータをフロントに渡す（マスターシートから動的に読み込む）
function getMasterData() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const masterSheet = ss.getSheetByName(MASTER_SHEET_NAME);
  const values = masterSheet.getDataRange().getValues();

  function readCol(colIdx) {
    return values.slice(1).map(row => row[colIdx]).filter(v => v !== '');
  }

  return {
    INDUSTRIES:     readCol(MASTER_COL.INDUSTRY   - 1),
    PREFERENCES:    readCol(MASTER_COL.PREFERENCE - 1),
    STATUSES:       readCol(MASTER_COL.STATUS     - 1),
    RESULTS:        readCol(MASTER_COL.RESULT     - 1),
    WEB_TYPES:      readCol(MASTER_COL.WEB_TYPE   - 1),
    SENKOU_TYPES:   MASTER.SENKOU_TYPES,
    SCHEDULE_TYPES: MASTER.SCHEDULE_TYPES,
    RESULT_STAGES:  MASTER.RESULT_STAGES,
  };
}
```

---

### calendar.gs

```javascript
// ============================================================
// calendar.gs - カレンダー操作
// ============================================================

function addCalendarEvent(title, date) {
  const calendar = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  const event = calendar.createAllDayEvent(title, date);
  event.addPopupReminder(CONFIG.REMINDER_MINUTES); // 1日前にポップアップ通知
  Logger.log(`カレンダーに登録: ${title} (${date})`);
}
```

---

### main.gs

```javascript
// ============================================================
// main.gs - Webアプリのエントリーポイント
// ============================================================

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('就活選考管理')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function registerCompanyFromApp(params) {
  return registerCompany(params);
}

function addScheduleFromApp(params) {
  return addSchedule(params);
}

function updateResultFromApp(params) {
  return updateResult(params);
}

function getCompaniesFromApp(senkouType) {
  return getCompanies(senkouType);
}

function getMasterDataFromApp() {
  return getMasterData();
}
```

---

### index.html

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>就活選考管理</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #f5f5f5; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    h1 { font-size: 22px; font-weight: bold; margin-bottom: 24px; color: #222; }
    h2 { font-size: 17px; font-weight: bold; margin-bottom: 16px; color: #444; }

    .tabs { display: flex; border-bottom: 2px solid #ddd; margin-bottom: 24px; }
    .tab { padding: 10px 20px; cursor: pointer; font-size: 14px; color: #888; border-bottom: 2px solid transparent; margin-bottom: -2px; }
    .tab.active { color: #2563eb; border-bottom-color: #2563eb; font-weight: bold; }

    .form-group { margin-bottom: 16px; }
    label { display: block; font-size: 13px; font-weight: bold; color: #555; margin-bottom: 6px; }
    .required::after { content: ' *'; color: #e53e3e; }
    input, select, textarea {
      width: 100%; padding: 10px 12px; border: 1px solid #ddd;
      border-radius: 6px; font-size: 14px; background: #fff;
    }
    input:focus, select:focus, textarea:focus {
      outline: none; border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37,99,235,0.1);
    }
    textarea { height: 80px; resize: vertical; }

    .btn {
      width: 100%; padding: 12px; border: none; border-radius: 6px;
      font-size: 15px; font-weight: bold; cursor: pointer; margin-top: 8px;
    }
    .btn-primary { background: #2563eb; color: #fff; }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-primary:disabled { background: #93c5fd; cursor: not-allowed; }

    .message { padding: 12px; border-radius: 6px; margin-bottom: 16px; font-size: 14px; display: none; }
    .message.success { background: #d1fae5; color: #065f46; display: block; }
    .message.error   { background: #fee2e2; color: #991b1b; display: block; }

    .hidden { display: none; }
    .section { background: #fff; border-radius: 10px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
  </style>
</head>
<body>
<div class="container">
  <h1>就活選考管理</h1>

  <div class="tabs">
    <div class="tab active" onclick="showTab('register')">新規登録</div>
    <div class="tab" onclick="showTab('schedule')">締切・日程追加</div>
    <div class="tab" onclick="showTab('result')">結果更新</div>
  </div>

  <div id="message" class="message"></div>

  <!-- 新規登録 -->
  <div id="tab-register" class="section">
    <h2>新規登録</h2>
    <div class="form-group">
      <label class="required">選考種類</label>
      <select id="reg-senkou-type"></select>
    </div>
    <div class="form-group">
      <label class="required">企業名</label>
      <input type="text" id="reg-company-name" placeholder="例: 株式会社〇〇">
    </div>
    <div class="form-group">
      <label>マイページID</label>
      <input type="text" id="reg-mypage-id" placeholder="例: user123">
    </div>
    <div class="form-group">
      <label>マイページリンク</label>
      <input type="url" id="reg-mypage-link" placeholder="https://...">
    </div>
    <div class="form-group">
      <label class="required">業界</label>
      <select id="reg-industry"></select>
    </div>
    <div class="form-group">
      <label class="required">志望度</label>
      <select id="reg-preference"></select>
    </div>
    <div class="form-group">
      <label class="required">選考状況</label>
      <select id="reg-status"></select>
    </div>
    <div class="form-group">
      <label>備考</label>
      <textarea id="reg-memo" placeholder="自由記述"></textarea>
    </div>
    <button class="btn btn-primary" onclick="submitRegister()">登録する</button>
  </div>

  <!-- 締切・日程追加 -->
  <div id="tab-schedule" class="section hidden">
    <h2>締切・日程追加</h2>
    <div class="form-group">
      <label class="required">選考種類</label>
      <select id="sch-senkou-type" onchange="loadCompanies('sch')"></select>
    </div>
    <div class="form-group">
      <label class="required">企業</label>
      <select id="sch-company"></select>
    </div>
    <div class="form-group">
      <label class="required">種別</label>
      <select id="sch-schedule-type" onchange="toggleWebType()"></select>
    </div>
    <div class="form-group hidden" id="web-type-group">
      <label>WEBテスト種類</label>
      <select id="sch-web-type"></select>
    </div>
    <div class="form-group">
      <label class="required">日付</label>
      <input type="date" id="sch-date">
    </div>
    <button class="btn btn-primary" onclick="submitSchedule()">カレンダーに登録する</button>
  </div>

  <!-- 結果更新 -->
  <div id="tab-result" class="section hidden">
    <h2>結果更新</h2>
    <div class="form-group">
      <label class="required">選考種類</label>
      <select id="res-senkou-type" onchange="loadCompanies('res')"></select>
    </div>
    <div class="form-group">
      <label class="required">企業</label>
      <select id="res-company"></select>
    </div>
    <div class="form-group">
      <label class="required">更新する選考</label>
      <select id="res-schedule-type"></select>
    </div>
    <div class="form-group">
      <label class="required">結果</label>
      <select id="res-result"></select>
    </div>
    <div class="form-group">
      <label class="required">選考状況</label>
      <select id="res-status"></select>
    </div>
    <div class="form-group">
      <label>備考</label>
      <textarea id="res-memo" placeholder="自由記述"></textarea>
    </div>
    <button class="btn btn-primary" onclick="submitResult()">更新する</button>
  </div>
</div>

<script>
let MASTER = {};

window.onload = function() {
  google.script.run
    .withSuccessHandler(function(data) {
      MASTER = data;
      initSelects();
    })
    .getMasterDataFromApp();
};

function initSelects() {
  ['reg-senkou-type', 'sch-senkou-type', 'res-senkou-type'].forEach(id => {
    fillSelect(id, MASTER.SENKOU_TYPES);
  });
  fillSelect('reg-industry', MASTER.INDUSTRIES);
  fillSelect('reg-preference', MASTER.PREFERENCES);
  ['reg-status', 'res-status'].forEach(id => fillSelect(id, MASTER.STATUSES));
  fillSelect('sch-schedule-type', MASTER.SCHEDULE_TYPES.map(s => s.label));
  fillSelect('res-schedule-type', MASTER.RESULT_STAGES.map(s => s.label));
  fillSelect('sch-web-type', MASTER.WEB_TYPES);
  fillSelect('res-result', MASTER.RESULTS);
}

function fillSelect(id, options) {
  const el = document.getElementById(id);
  el.innerHTML = '<option value="">選択してください</option>' +
    options.map(o => `<option value="${o}">${o}</option>`).join('');
}

function showTab(tab) {
  ['register', 'schedule', 'result'].forEach(t => {
    document.getElementById('tab-' + t).classList.toggle('hidden', t !== tab);
  });
  document.querySelectorAll('.tab').forEach((el, i) => {
    el.classList.toggle('active', ['register', 'schedule', 'result'][i] === tab);
  });
  clearMessage();
}

function loadCompanies(prefix) {
  const type = document.getElementById(prefix + '-senkou-type').value;
  if (!type) return;
  google.script.run
    .withSuccessHandler(function(companies) {
      const el = document.getElementById(prefix + '-company');
      el.innerHTML = '<option value="">選択してください</option>' +
        companies.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    })
    .getCompaniesFromApp(type);
}

function toggleWebType() {
  const type = document.getElementById('sch-schedule-type').value;
  document.getElementById('web-type-group').classList.toggle('hidden', type !== 'WEBテスト締切');
}

function showMessage(text, isError) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.className = 'message ' + (isError ? 'error' : 'success');
  window.scrollTo(0, 0);
}

function clearMessage() {
  document.getElementById('message').className = 'message';
}

function resetRegisterForm() {
  document.getElementById('reg-company-name').value = '';
  document.getElementById('reg-mypage-id').value    = '';
  document.getElementById('reg-mypage-link').value  = '';
  document.getElementById('reg-memo').value         = '';
  ['reg-senkou-type', 'reg-industry', 'reg-preference', 'reg-status'].forEach(id => {
    document.getElementById(id).selectedIndex = 0;
  });
}

function resetScheduleForm() {
  document.getElementById('sch-date').value = '';
  ['sch-company', 'sch-schedule-type', 'sch-web-type'].forEach(id => {
    document.getElementById(id).selectedIndex = 0;
  });
  document.getElementById('web-type-group').classList.add('hidden');
}

function resetResultForm() {
  document.getElementById('res-memo').value = '';
  ['res-company', 'res-schedule-type', 'res-result', 'res-status'].forEach(id => {
    document.getElementById(id).selectedIndex = 0;
  });
}

function submitRegister() {
  const params = {
    senkou_type:  document.getElementById('reg-senkou-type').value,
    company_name: document.getElementById('reg-company-name').value,
    mypage_id:    document.getElementById('reg-mypage-id').value,
    mypage_link:  document.getElementById('reg-mypage-link').value,
    industry:     document.getElementById('reg-industry').value,
    preference:   document.getElementById('reg-preference').value,
    status:       document.getElementById('reg-status').value,
    memo:         document.getElementById('reg-memo').value,
  };
  if (!params.senkou_type || !params.company_name || !params.industry || !params.preference || !params.status) {
    showMessage('必須項目を入力してください', true); return;
  }
  google.script.run
    .withSuccessHandler(r => {
      showMessage(r.success ? '登録しました！' : r.message, !r.success);
      if (r.success) resetRegisterForm();
    })
    .withFailureHandler(e => showMessage('エラー: ' + e.message, true))
    .registerCompanyFromApp(params);
}

function submitSchedule() {
  const params = {
    senkou_type:   document.getElementById('sch-senkou-type').value,
    company_id:    document.getElementById('sch-company').value,
    schedule_type: document.getElementById('sch-schedule-type').value,
    date:          document.getElementById('sch-date').value,
    web_type:      document.getElementById('sch-web-type').value,
  };
  if (!params.senkou_type || !params.company_id || !params.schedule_type || !params.date) {
    showMessage('必須項目を入力してください', true); return;
  }
  google.script.run
    .withSuccessHandler(r => {
      showMessage(r.success ? 'カレンダーに登録しました！' : r.message, !r.success);
      if (r.success) resetScheduleForm();
    })
    .withFailureHandler(e => showMessage('エラー: ' + e.message, true))
    .addScheduleFromApp(params);
}

function submitResult() {
  const params = {
    senkou_type:   document.getElementById('res-senkou-type').value,
    company_id:    document.getElementById('res-company').value,
    schedule_type: document.getElementById('res-schedule-type').value,
    result:        document.getElementById('res-result').value,
    status:        document.getElementById('res-status').value,
    memo:          document.getElementById('res-memo').value,
  };
  if (!params.senkou_type || !params.company_id || !params.schedule_type || !params.result || !params.status) {
    showMessage('必須項目を入力してください', true); return;
  }
  google.script.run
    .withSuccessHandler(r => {
      showMessage(r.success ? '更新しました！' : r.message, !r.success);
      if (r.success) resetResultForm();
    })
    .withFailureHandler(e => showMessage('エラー: ' + e.message, true))
    .updateResultFromApp(params);
}
</script>
</body>
</html>
```

---

## STEP 5: 初期化スクリプトを実行

1. GASエディタで `init.gs` を開く
2. 関数のプルダウンから `initializeSheets` を選択
3. 「実行」ボタン（▶）をクリック
4. 初回実行時は権限確認が出るので許可する

> 権限確認の手順:
> 「権限を確認」→ 自分のGoogleアカウントを選択 →「詳細」→「（プロジェクト名）に移動」→「許可」

5. スプレッドシートを開いて4シート（春夏インターン・秋冬インターン・本選考・マスター）が作成されていればOK

---

## STEP 6: Webアプリとしてデプロイ

1. GASエディタ右上の「デプロイ」→「新しいデプロイ」をクリック
2. 歯車アイコン → 「ウェブアプリ」を選択
3. 以下の通り設定する

| 項目 | 設定値 |
|------|--------|
| 説明 | 就活選考管理 v1 |
| 次のユーザーとして実行 | 自分 |
| アクセスできるユーザー | 自分のみ |

4. 「デプロイ」をクリック
5. 再度権限許可を求められたら「許可」
6. 表示された **ウェブアプリのURL** をコピーしてブックマークする

> ⚠️ このURLがWebアプリの入口になります。大切に保管してください。

---

## STEP 7: 動作確認

以下の順番でテストする。

1. WebアプリのURLをブラウザで開く
2. 「新規登録」タブで企業を1件登録してみる
3. スプレッドシートに行が追加されているか確認
4. 「締切・日程追加」タブで登録した企業を選んで日付を入れる
5. Googleカレンダーにイベントが登録されているか確認（1日前リマインダーも設定される）
6. 「結果更新」タブで結果を入力してスプレッドシートが更新されるか確認

---

## コードを修正したあとの再デプロイ

コードを変更した場合は新しいデプロイが必要。

1. 「デプロイ」→「デプロイを管理」
2. 鉛筆アイコン（編集）をクリック
3. バージョンを「新バージョン」に変更
4. 「デプロイ」をクリック

> URLは変わらないのでブックマークし直す必要はなし。

---

## マスターデータの編集方法

スプレッドシートの「マスター」シートを直接編集することで、Webアプリのドロップダウン選択肢を変更できる。

| 列 | 内容 | 編集例 |
|----|------|--------|
| A | 業界 | 新しい業界を行追加 |
| B | 志望度 | 変更不要（高・中・低） |
| C | 選考状況 | カスタムステータスを追加 |
| D | 結果 | 変更不要（結果待ち・合格・不合格・なし） |
| E | WEBテスト種類 | 新しいテスト種類を追加 |

> ⚠️ ヘッダー行（1行目）は削除しないこと。GASの再デプロイは不要。

---

## トラブルシューティング

| 症状 | 原因・対処 |
|------|-----------|
| 「スプレッドシートが見つかりません」 | `config.gs` の `SPREADSHEET_ID` を確認 |
| カレンダーに登録されない | `config.gs` の `CALENDAR_ID` を確認。`primary` で動かない場合はカレンダー設定からIDをコピー |
| 権限エラーが出る | デプロイを削除して再デプロイし、権限を再許可 |
| 企業一覧が出ない | 先に新規登録を1件してから試す |
| 変更が反映されない | 再デプロイを忘れていないか確認 |
| 列がずれて書き込まれる | 再デプロイ前の古いコードが動いている。再デプロイを実行する |

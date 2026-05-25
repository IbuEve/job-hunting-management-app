// ============================================================
// config.gs - 設定ファイル（自分の環境に合わせて変更する）
// ============================================================

const CONFIG = {
  // スプレッドシートID（URLの /d/XXXXXXXXXX/ の部分）
  SPREADSHEET_ID: '15OTdLEDFoFB-Jr8z1vMCI3xzdin8903uK79v9Q0qOPM',

  // カレンダーID（メインカレンダーは "primary" でOK）
  CALENDAR_ID: 'primary',

  // インターン(仮)カレンダーID（GoogleカレンダーのカレンダーIDを入力）
  INTERN_CALENDAR_ID: 'cc2837beb01ec5073a2ee517109a33eea7d905a93e88897a0fbab60f210a9b0e@group.calendar.google.com',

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

// イベントシート名
const EVENT_SHEET_NAME = 'イベント';

// インターン日程シート名
const INTERN_SHEET_NAME = 'インターン日程';

// インターン日程シートの列番号（1始まり）
const INTERN_COL = {
  SCHEDULE_ID: 1, // A: 日程ID
  COMPANY:     2, // B: 企業名
  SENKOU_TYPE: 3, // C: 選考種類（春夏/秋冬）
  START_DATE:  4, // D: 開始日
  END_DATE:    5, // E: 終了日
  MEMO:        6, // F: 備考
  CREATED_AT:  7, // G: 登録日時
};

// イベントシートの列番号（1始まり）
const EVENT_COL = {
  EVENT_ID:   1, // A: イベントID
  EVENT_NAME: 2, // B: イベント名
  COMPANY:    3, // C: 企業名
  START_DT:   4, // D: 開始日時
  END_DT:     5, // E: 終了日時
  URL:        6, // F: URL
  LOCATION:   7, // G: 場所
  MEMO:       8, // H: 備考
  CREATED_AT: 9, // I: 登録日時
};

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

// マスターデータ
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

  RESULTS: ['未実施', '結果待ち(提出済み)', '合格', '不合格', 'なし'],

  WEB_TYPES: ['SPI', 'ENG', '玉手箱', 'GAB', 'TG-WEB', 'その他'],

  PREFERENCES: ['高', '中', '低'],

  // 締切・日程追加で使用（colResult: null の場合は結果列なし）
  SCHEDULE_TYPES: [
    { label: '申し込み締切', colDate: 8,  colResult: null, calLabel: '申し込み〆切',    hasWebType: false },
    { label: 'ES締切',        colDate: 9,  colResult: 10,   calLabel: 'ES 〆切',         hasWebType: false },
    { label: 'WEBテスト締切', colDate: 11, colResult: 13,   calLabel: 'WEBテスト 〆切',  hasWebType: true  },
    { label: 'GD日程',        colDate: 14, colResult: 15,   calLabel: 'GD',               hasWebType: false },
    { label: '1次面接日程',   colDate: 16, colResult: 17,   calLabel: '1次面接',          hasWebType: false },
    { label: '2次面接日程',   colDate: 18, colResult: 19,   calLabel: '2次面接',          hasWebType: false },
    { label: '3次面接日程',   colDate: 20, colResult: 21,   calLabel: '3次面接',          hasWebType: false },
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

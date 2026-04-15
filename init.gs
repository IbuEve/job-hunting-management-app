// ============================================================
// init.gs - 初期化スクリプト（最初に1回だけ実行する）
// ============================================================

function initializeSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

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

    Logger.log(`シート「${name}」を初期化しました`);
  });

  // デフォルトシートを削除
  const defaultSheet = ss.getSheetByName('シート1');
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }

  SpreadsheetApp.getUi().alert('初期化が完了しました！');
}

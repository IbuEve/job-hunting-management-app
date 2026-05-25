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

function registerEventFromApp(params) {
  return registerEvent(params);
}

function registerInternScheduleFromApp(params) {
  return registerInternSchedule(params);
}

// ============================================================
// calendar.gs - カレンダー操作
// ============================================================

function addCalendarEvent(title, date) {
  const calendar = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  const event = calendar.createAllDayEvent(title, date);
  event.addPopupReminder(CONFIG.REMINDER_MINUTES); // 1日前にポップアップ通知
  Logger.log(`カレンダーに登録: ${title} (${date})`);
}

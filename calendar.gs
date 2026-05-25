// ============================================================
// calendar.gs - カレンダー操作
// ============================================================

function addCalendarEvent(title, date) {
  const calendar = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  const event = calendar.createAllDayEvent(title, date);
  event.addPopupReminder(CONFIG.REMINDER_MINUTES); // 1日前にポップアップ通知
  Logger.log(`カレンダーに登録: ${title} (${date})`);
}

function addInternCalendarEvent(title, startDate, endDate) {
  const calendar = CalendarApp.getCalendarById(CONFIG.INTERN_CALENDAR_ID);
  const event = calendar.createAllDayEvent(title, startDate, endDate);
  Logger.log(`インターンカレンダーに登録: ${title} (${startDate} 〜 ${endDate})`);
}

function addTimedCalendarEvent(title, startDate, endDate, location, description) {
  const calendar = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  // 終了日時が未指定の場合は開始+1時間
  const end = endDate || new Date(startDate.getTime() + 60 * 60 * 1000);
  const event = calendar.createEvent(title, startDate, end, {
    location: location || '',
    description: description || '',
  });
  event.addPopupReminder(CONFIG.REMINDER_MINUTES);
  Logger.log(`カレンダーに登録: ${title} (${startDate} 〜 ${end})`);
}

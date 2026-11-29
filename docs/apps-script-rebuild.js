/**
 * Paste this into Extensions > Apps Script on the church Google Sheet.
 * Set DEPLOY_HOOK_URL in Project Settings > Script properties; do not put it here.
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Site').addItem('Rebuild now', 'rebuildSite').addToUi();
}
function rebuildSite() {
  const url = PropertiesService.getScriptProperties().getProperty('DEPLOY_HOOK_URL');
  if (!url) throw new Error('DEPLOY_HOOK_URL is not configured in Script Properties.');
  UrlFetchApp.fetch(url, { method: 'post', muteHttpExceptions: true });
  SpreadsheetApp.getActive().toast('Rebuild started. Changes appear in a few minutes.', 'Berea website');
}

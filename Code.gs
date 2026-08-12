"use strict";

function onOpen() {
  SpreadsheetApp.getUi().createMenu("ポートフォリオ検索").addItem("検索を実行", "runPortfolioSearch").addItem("初期設定", "setupPortfolioSearch").addToUi();
}

function setupPortfolioSearch() {
  var book = SpreadsheetApp.getActive();
  var config = book.getSheetByName("設定") || book.insertSheet("設定");
  config.clear(); config.getRange("A1:B3").setValues([["項目", "値"], ["DriveフォルダID", ""], ["検索語", ""]]); config.setFrozenRows(1); config.autoResizeColumns(1, 2);
  ensureOutputSheet_(book, "検索結果", ["ファイル名", "形式", "該当箇所", "抜粋／判定", "一致方法", "URL"]);
  ensureOutputSheet_(book, "実行ログ", ["実行日時", "状態", "対象件数", "一致件数", "詳細"]);
}

function ensureOutputSheet_(book, name, headers) {
  var sheet = book.getSheetByName(name) || book.insertSheet(name); sheet.clear(); sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold"); sheet.setFrozenRows(1); return sheet;
}

function runPortfolioSearch() {
  var book = SpreadsheetApp.getActive(); var config = book.getSheetByName("設定");
  if (!config) throw new Error("先に初期設定を実行してください。");
  var folderId = config.getRange("B2").getDisplayValue().trim(); var keyword = config.getRange("B3").getDisplayValue().trim();
  var resultSheet = ensureOutputSheet_(book, "検索結果", ["ファイル名", "形式", "該当箇所", "抜粋／判定", "一致方法", "URL"]);
  var log = book.getSheetByName("実行ログ") || ensureOutputSheet_(book, "実行ログ", ["実行日時", "状態", "対象件数", "一致件数", "詳細"]);
  try {
    var result = searchFolder(folderId, keyword); if (result.rows.length) resultSheet.getRange(2, 1, result.rows.length, 6).setValues(result.rows); resultSheet.autoResizeColumns(1, 6);
    log.appendRow([new Date(), result.errors.length ? "一部失敗" : "成功", result.scanned, result.rows.length, result.errors.map(function(item) { return item.join(": "); }).join(" / ")]);
    SpreadsheetApp.getUi().alert(result.rows.length + "件見つかりました。");
  } catch (error) { log.appendRow([new Date(), "失敗", 0, 0, error.message]); throw error; }
}


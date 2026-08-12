"use strict";

var SEARCH_LIMIT = 500;
var MIME_SHEET = "application/vnd.google-apps.spreadsheet";
var MIME_SLIDES = "application/vnd.google-apps.presentation";
var OFFICE_MIMES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint"
];

function validateSearchInput(folderId, keyword) {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(String(folderId || ""))) throw new Error("フォルダIDの形式を確認してください。");
  var value = String(keyword || "").trim();
  if (!value || value.length > 100) throw new Error("検索語は1〜100文字で入力してください。");
  return value;
}

function escapeDriveQuery(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

function listFolderFiles(folderId) {
  var files = [];
  var nextPageCursor;
  do {
    var response = Drive.Files.list({ q: "'" + escapeDriveQuery(folderId) + "' in parents and trashed = false", fields: "nextPageToken,files(id,name,mimeType,webViewLink)", pageSize: Math.min(100, SEARCH_LIMIT - files.length), pageToken: nextPageCursor });
    files = files.concat(response.files || []);
    nextPageCursor = response.nextPageToken;
  } while (nextPageCursor && files.length < SEARCH_LIMIT);
  return files.slice(0, SEARCH_LIMIT);
}

function officeIndexedIds(folderId, keyword) {
  var query = "'" + escapeDriveQuery(folderId) + "' in parents and trashed = false and fullText contains '" + escapeDriveQuery(keyword) + "'";
  var response = Drive.Files.list({ q: query, fields: "files(id)", pageSize: SEARCH_LIMIT });
  return new Set((response.files || []).map(function(file) { return file.id; }));
}

function searchGoogleSheet(file, keyword) {
  var rows = [];
  SpreadsheetApp.openById(file.id).getSheets().forEach(function(sheet) {
    var range = sheet.getDataRange();
    var values = range.getDisplayValues();
    values.forEach(function(line, rowIndex) {
      line.forEach(function(value, colIndex) {
        if (includesKeyword(value, keyword)) rows.push(buildSearchRow(file, sheet.getName() + "!" + columnName(colIndex + 1) + (rowIndex + 1), clipSnippet(value, keyword, 45), "本文一致"));
      });
    });
  });
  return rows;
}

function searchGoogleSlides(file, keyword) {
  var rows = [];
  SlidesApp.openById(file.id).getSlides().forEach(function(slide, index) {
    var text = slide.getPageElements().map(function(element) {
      return element.getPageElementType() === SlidesApp.PageElementType.SHAPE ? element.asShape().getText().asString() : "";
    }).join(" ");
    if (includesKeyword(text, keyword)) rows.push(buildSearchRow(file, "スライド " + (index + 1), clipSnippet(text, keyword, 60), "本文一致"));
  });
  return rows;
}

function columnName(number) {
  var name = "";
  while (number > 0) { var mod = (number - 1) % 26; name = String.fromCharCode(65 + mod) + name; number = Math.floor((number - mod) / 26); }
  return name;
}

function searchFolder(folderId, keyword) {
  keyword = validateSearchInput(folderId, keyword);
  var files = listFolderFiles(folderId);
  var indexed = officeIndexedIds(folderId, keyword);
  var rows = [];
  var errors = [];
  files.forEach(function(file) {
    try {
      if (file.mimeType === MIME_SHEET) rows = rows.concat(searchGoogleSheet(file, keyword));
      else if (file.mimeType === MIME_SLIDES) rows = rows.concat(searchGoogleSlides(file, keyword));
      else if (OFFICE_MIMES.indexOf(file.mimeType) >= 0 && indexed.has(file.id)) rows.push(buildSearchRow(file, "Drive全文インデックス", "検索語を含むファイルとしてDriveが判定", "インデックス一致"));
    } catch (error) { errors.push([file.name, error.message]); }
  });
  return { rows: rows, errors: errors, scanned: files.length };
}

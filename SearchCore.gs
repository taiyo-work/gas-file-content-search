"use strict";

function normalizeSearchText(value) {
  return String(value == null ? "" : value).normalize("NFKC").toLowerCase();
}

function includesKeyword(value, keyword) {
  return normalizeSearchText(value).includes(normalizeSearchText(keyword));
}

function clipSnippet(value, keyword, radius) {
  const text = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  const normalized = normalizeSearchText(text);
  const needle = normalizeSearchText(keyword);
  const index = normalized.indexOf(needle);
  if (index < 0) return text.slice(0, radius * 2);
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + needle.length + radius);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

function buildSearchRow(file, location, snippet, matchType) {
  return [file.name, file.mimeType, location, snippet, matchType, file.webViewLink || `https://drive.google.com/open?id=${file.id}`];
}

if (typeof module !== "undefined") module.exports = { normalizeSearchText, includesKeyword, clipSnippet, buildSearchRow };


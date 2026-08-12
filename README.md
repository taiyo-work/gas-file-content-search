# PF004 | Drive File Content Search

Googleスプレッドシートを操作画面として、指定したGoogle Driveフォルダ内のファイルをキーワード検索するGoogle Apps Scriptです。自主制作のポートフォリオであり、実在する顧客案件の成果物ではありません。

![検索結果プレビュー](docs/search-preview.svg)

## できること

- フォルダIDと検索語を入力して検索
- Googleスプレッドシートはシート名・セル番地・該当値を表示
- Googleスライドはページ番号・該当テキストを表示
- Excel・PowerPointはGoogle Driveの全文インデックスで一致を判定
- ファイル名、形式、該当箇所または判定方法、URLを結果シートへ出力
- 元ファイルを更新・移動・削除しない
- 検索件数とエラーを実行ログへ記録

## 重要な制約

OfficeファイルはApps Scriptから本文構造を直接読み取らず、Driveの`fullText contains`検索を使います。そのため、Excelのセル番地やPowerPointのページ番号は表示せず「Driveインデックス一致」と表示します。Drive側で未索引のファイル、画像化された文字、部分文字列は検出できない場合があります。

## ファイル構成

- `Code.gs`：メニュー、設定、結果出力
- `SearchService.gs`：検索処理と入力検証
- `SearchCore.gs`：文字列照合・結果整形の純粋関数
- `appsscript.json`：最小権限に絞ったManifest
- `tests/test_search_core.js`：ローカル単体テスト

## 導入

1. 新しいGoogleスプレッドシートを作成します。
2. 拡張機能からApps Scriptを開き、3つの`.gs`ファイルを追加します。
3. Apps Scriptの「サービス」からDrive API v3を有効にします。
4. `appsscript.json`を反映し、`setupPortfolioSearch()`を1回実行します。
5. `設定`シートのB2へフォルダID、B3へ検索語を入力します。
6. メニューの「ポートフォリオ検索 > 検索を実行」を選びます。

## 権限と安全性

- Driveは読み取り専用スコープです。
- スプレッドシートへの書込みは、このツールを設置したブックだけです。
- APIキーやパスワードを保存しません。
- 入力値を検証し、検索語は100文字、対象ファイルは500件で打ち切ります。
- ファイル単位の失敗はログへ残し、他の検索を継続します。

## テスト

```powershell
node tests/test_search_core.js
```

## 想定用途

会議資料、過去の集計表、提案資料などが複数ファイルに分散しており、保存先フォルダは分かるものの、どのファイルに目的の言葉があるか分からない場面を想定しています。


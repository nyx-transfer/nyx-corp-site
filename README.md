# 株式会社ニュクス コーポレートサイト

株式会社ニュクス（Nyx Co., Ltd.）の公式サイトです。HTML / CSS / JavaScript のみの静的サイトで、ビルドは不要です。GitHub Pages（`main` ブランチ／ルート）で公開しています。

公開URL: https://nyx-transfer.github.io/nyx-corp-site/

## ファイル構成

| ファイル | 内容 |
|---|---|
| `index.html` | トップ（会社紹介・事業一覧・お知らせ） |
| `services.html` | 事業内容（主力4事業の詳細＋準備中2事業） |
| `company.html` | 会社概要 |
| `contact.html` | お問い合わせフォーム・個人情報の取り扱い |
| `404.html` | ページが見つからない場合の表示 |
| `css/style.css` | 全ページ共通のスタイル |
| `js/main.js` | メニュー開閉・表示アニメーション・お問い合わせフォーム |
| `assets/` | favicon・OGP画像 |
| `sitemap.xml` / `robots.txt` | 検索エンジン向け |

## 登記完了後に差し替える箇所

ファイル内の `TODO` コメントが目印です。

- **設立日**: `company.html` の「設立」欄、`index.html` のお知らせ欄（現在「2026年12月設立」）
- **所在地**: `company.html` の「所在地」欄（現在「東京都港区」のみ）
- **お問い合わせ送信先**: `js/main.js` の `CONTACT_EMAIL`（現在は仮の `info@example.com`）。この1か所を変えると、フォームの送信先とお問い合わせページの表示が両方変わります。

## お問い合わせフォームについて

GitHub Pages ではサーバー側でメールを送れないため、送信ボタンで訪問者のメールソフトを起動し、入力内容を本文に入れる方式にしています。フォーム送信サービス（Formspree 等）に切り替える場合は、`contact.html` の `<form>` に `action` と `method="POST"` を設定し、`js/main.js` のフォーム送信処理を外してください。

## 画像・素材

写真は使用していません。背景・図版（「イメージ図」と表記したもの）はすべて CSS と SVG で作成しています。フォントは Google Fonts（Noto Sans JP、Cormorant Garamond。いずれも SIL Open Font License）を読み込んでいます。

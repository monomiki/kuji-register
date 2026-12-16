# 久印良品 会計（即売会用 簡易レジ）

2026.12.19(土) 新宿住友ビル三角広場 DAY1 F11 の頒布物向け、スマホで使う簡易会計アプリです。

## アプリURL

**https://イキモノ.コム/kuji-register/**  
（punycode: https://xn--ecks3h9c.xn--tckwe/kuji-register/）

iPhone の Safari で開き、「共有」→「ホーム画面に追加」しておくと、アプリのように全画面で使えます（オフライン起動にも対応）。

## 使い方

1. アプリを開き、最初に **記入者**（unknown / 生物 / york / gest1 / gest2）をタップします。右上の記入者名からいつでも変更できます。
2. 価格表と同じ配置の商品をタップすると、その商品の右上に **− / 数量 / ＋** が出現します。
3. 左右のページは **左右スワイプ** または上部の「左ページ / 右ページ」で切り替えます。
4. 右上の **会計** を押すと、選択中の商品・数量・価格・合計が出ます。**確定** を押すと、お預かり金額ごとのお釣り候補が表示されます。
5. 右上の **取り消し** を押すと、これまでに確定した会計の一覧が出ます。右端の **✕** →「本当に消しますか？」で **はい** を押すと取り消せます。取り消した会計は「取り消し」シートに保存されます。
6. 会計は自動でスプレッドシートへ送信されます。電波が無い場所では端末に保存され、オンラインに戻ると自動送信されます。

## Google スプレッドシート（自動連携）

会計の登録・取り消しは、自動的に次の Google スプレッドシートへ反映されます。

https://docs.google.com/spreadsheets/d/19vofFy1rj_j-MD9O53HxQWxJEDeeymZ1P0IvmVFzbgA/edit

- `会計` … 現在有効な会計（1行＝1会計、商品明細・点数・合計）
- `取り消し` … 取り消した会計の控え（取消日時・取消者つき）
- `集計` … 総会計・記入者別・商品別の集計

取り消し画面の **「Googleスプレッドシート」** から実物を開けます。**「Excel」** はローカルのバックアップ（`data\kuji_sales.xlsx`）のダウンロードです。

- 同期はこの PC のバックエンドが、Apps Script の Web アプリ（`script.google.com`）へ state を POST する方式です。Google 側の認証はアプリの利用者には不要です。
- 同期設定: `C:\Users\Miki\Documents\MAID_BOX\.local\kuji-register-server\data\google_sync.json`
- 同期先の Apps Script プロジェクト: `https://script.google.com/u/0/home/projects/19BGW4Zn-VSmHqzkm646loz6ZCUUmT6J8XQcx8q4lh_7vZo0cF8mkshRv/edit`（実行: mono91015@gmail.com / アクセス: 全員）
- 会計直後は通常数秒で反映されます。Google 側が混雑・オフラインのときは自動で再送します（会計操作は Google の応答を待たずに完了します）。
- ローカルの Excel ファイル: `C:\Users\Miki\Documents\MAID_BOX\.local\kuji-register-server\data\kuji_sales.xlsx`（バックアップ用途）

## 構成・運用

- `index.html` / `style.css` / `app.js` / `sw.js` — GitHub Pages で配信する PWA（オフライン対応）
- `assets/items/` — 価格表画像から切り出した商品サムネイル
- バックエンドはこの PC（`.local/kuji-register-server/server.py`、127.0.0.1:18770）で動作し、Cloudflare Quick Tunnel 経由で公開しています。
- `.local/kuji-register-server/supervisor.py` がサーバーとトンネルを常時監視し、URL が変わったときは `config.js` を自動更新して GitHub へ push します。Windows のスタートアップ（`KujiRegisterSupervisor.vbs`）から自動起動します。
- PC がスリープ・シャットダウンしている間は同期できません。その間の会計は端末に保存され、PC 復帰後（アプリを開き直したとき）に自動送信されます。

## 注意

- 同じ会計データを複数端末で共有するため、オンライン時は取り消し一覧が最新のスプレッドシート内容に更新されます。
- 同時刻に複数端末から取り消した場合は、最後に反映された方が優先されます。

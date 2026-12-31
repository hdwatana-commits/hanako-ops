# ハナコカンパニー日報
OPSホームの「ハナコカンパニーの日報・投稿予定・タスク状況を見る」から開きます。既存の同期ログインが必要な閲覧専用ページです。日報の日付、ブランド、SNS、状態で確認できます。画面が開いている間は60秒ごとに再確認します。

## データ
既存の OPS 同期データは変更しません。専用の `public.hanako_company_daily_reports` を利用します。
`supabase-company-dashboard.sql` のテーブル定義は authenticated に自分の行の SELECT のみを許可し、運用報告の作成・更新は信頼できる管理側で実行します。管理資格情報は公開リポジトリや JavaScript に入れません。

データのキーは `user_id` と日本時間の日報日 `report_date`。payload の date は report_date と同じ文字列にします。オブジェクトの仕様：
- date, updatedAt: ISO形式の日付/日時（DB updated_at を正とする）
- summaryTodayDate, summaryTomorrowDate, summaryToday[], summaryTomorrow[]: 対象日と要点
- posts[]: date, time, brand, platform, status, topic, url?, note?, verifiedAt?（または asOf）
- roles[]: name, team, role, status, note?, verifiedAt?（または asOf）
- tasks[]: title, owner, scheduledAt, status, note?, verifiedAt?（または asOf）
- kpis[]: brand, platform, views, likes, comments, saves, linkClicks, metricAsOf, metricDate?, viewMetric?, note?, profileVisits?, roomClicks?, sales?

代表状態: published, scheduled, draft, prepared, running, pending, unverified, blocked, failed, completed。未確認の状態は推測されません。測定できなかった数値は null、非提供・未確認は明示値を使えます。閲覧・表示・動画再生を異なる種類の数値として記録し、横断で合算しません。

## 検証
`node --test tests/company-dashboard.test.mjs tests/app-version-consistency.test.mjs`（外部通信・実際のアカウント不要）
ブラウザ検証: Playwright と Chromium が利用可能な環境で、`node --test tests/company-dashboard-browser.test.mjs`。必要に応じて CHROMIUM_PATH に実行ファイルを指定できます。ブラウザテストは合成データで、外部通信を遮断しています。

## 稼働状況（司令室）
日報上部の「稼働状況」または下部メニューから切り替えます。統括・本部・各ジャンルの所属は roles[].team、名前・役割は roles[].name/role から表示します。担当タップで業務と確認時点を参照できます。

現在状態の更新を行う管理側は、次の項目を必要なときに追加してください。
- roles[].liveStatus: running / pending / completed / blocked / error / unknown
- roles[].liveUpdatedAt: タイムゾーン付き ISO 8601 観測時刻
- roles[].liveTask: 確認できた短い業務内容

現在の日本時間の日報で、15分以内の作業中確認のみ作業中の分類とタイピング演出を表示します。完了はガッツポーズ、待機は準備ポーズ、未確認は静かな確認ポーズ、要対応は動かない停止ポーズです。各担当のアニメーションはただのキャラクター演出であり、現在稼働の証拠ではありません。古い作業中記録は要再確認、未来または過去の日付・未取得時刻は未確認の確認ポーズになり、実際の状態ラベルと従来の status、note の日報記録は区別します。動きの軽減を指定した端末では全アニメーションを停止します。

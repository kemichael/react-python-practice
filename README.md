# React × FastAPI × MySQL 商品管理アプリ

React 製フロントエンドと FastAPI 製 REST API、MySQL を組み合わせたシンプルな CRUD 学習プロジェクトです。Docker Compose を使うことで、フロント・バックエンド・データベースを一括で立ち上げられます。

## 主な機能
- 商品の一覧表示・詳細取得
- 商品の新規登録・更新・削除
- 在庫数と価格から合計在庫額を自動集計
- バリデーションとエラーメッセージ表示

## ディレクトリ構成
```
.
├── backend/          # FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── crud.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   └── Dockerfile
├── frontend/         # React (Vite) フロントエンド
│   ├── src/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 使用技術
- フロントエンド: React 18, Vite, Fetch API
- バックエンド: FastAPI, SQLAlchemy 2.x, Uvicorn
- データベース: MySQL 8.0
- インフラ: Docker Compose

## 事前準備
- Docker / Docker Compose
- (任意) Node.js 22.12 以上、または 20.19 はビルド時の警告回避に推奨

## クイックスタート (Docker)
```bash
docker compose up --build
```
- フロントエンド: http://localhost:5173
- バックエンド API: http://localhost:8000
- MySQL: ポート 3306、ユーザー `appuser`、パスワード `apppassword`、DB 名 `products`

初回起動時に FastAPI が `products` テーブルを自動作成します。

### コマンド覚書
- 停止: `docker compose down`
- DB ボリューム削除を含む停止: `docker compose down -v`

## ローカル開発

### フロントエンドのみ
```bash
cd frontend
cp .env.example .env                # 必要なら API の URL を調整
npm install
npm run dev
```
デフォルトでは `VITE_API_URL=http://localhost:8000` を参照します。

### バックエンドのみ
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
環境変数は `.env.example` を参考にしてください。

## API リファレンス

| メソッド | パス             | 説明       | リクエスト例 |
|----------|------------------|------------|--------------|
| GET      | `/health`        | ヘルスチェック | - |
| GET      | `/products`      | 商品一覧   | - |
| GET      | `/products/{id}` | 商品詳細   | - |
| POST     | `/products`      | 商品登録   | `{"name": "...", "price": 1200.0, "quantity": 10}` |
| PUT      | `/products/{id}` | 商品更新   | 更新したい項目のみ送信可 |
| DELETE   | `/products/{id}` | 商品削除   | - |

### リクエスト/レスポンス例
```http
POST /products
Content-Type: application/json

{
  "name": "ノートパソコン",
  "description": "15インチ / 16GB RAM",
  "price": 98000,
  "quantity": 5
}
```

```json
{
  "id": 1,
  "name": "ノートパソコン",
  "description": "15インチ / 16GB RAM",
  "price": 98000.0,
  "quantity": 5
}
```

## データベース

| カラム名     | 型            | 備考             |
|--------------|---------------|------------------|
| `id`         | INT           | 主キー、自動採番 |
| `name`       | VARCHAR(100)  | 必須             |
| `description`| TEXT          | 任意             |
| `price`      | DECIMAL(10,2) | 必須、0 以上     |
| `quantity`   | INT           | 必須、0 以上     |

MySQL のデータは Docker ボリューム `db_data` に永続化されます。

## 注意点
- Node.js 22.12 未満で `npm run build` すると Vite から警告が表示されます。動作には問題ありませんが、必要に応じてアップグレードしてください。
- CORS はデモ用途のためワイルドカードで許可しています。本番環境では適切に制限してください。

## 学習のヒント
- バリデーションやエラーハンドリングを追加し挙動を確認
- CORS 制御や認証を導入してみる
- React Query や Zustand などのライブラリに置き換えて比較してみる

# Agenda+ Frontend

Agenda+ 前端應用，使用 React + Vite 構建。

## 快速開始

### 安裝依賴

```bash
npm install
```

### 開發環境

```bash
npm run dev
```

開發服務器會在 `http://localhost:5173` 啟動，API請求會自動代理到後端。

### 生產構建

```bash
npm run build
```

構建文件會輸出到 `dist/` 目錄。

## 環境配置

### API地址配置

前端支持通過環境變量配置API地址：

- **開發環境**: 使用相對路徑 `/api`（通過Vite代理）
- **生產環境**: 默認使用 `http://98.159.109.110:3000/api`

創建 `.env.local` 文件自定義配置：

```bash
# 生產環境API地址
VITE_API_URL=http://98.159.109.110:3000/api
```

## 部署

詳見 [DEPLOYMENT.md](./DEPLOYMENT.md)

## 技術棧

- **框架**: React 19
- **構建工具**: Vite
- **樣式**: Tailwind CSS
- **動畫**: Framer Motion
- **圖標**: Lucide React
- **路由**: React Router
- **HTTP客戶端**: Axios

## 功能特性

- ✅ 用戶認證（登錄/註冊）
- ✅ 課程表管理
- ✅ 任務/作業管理
- ✅ 人員關係管理
- ✅ 想法/日記管理
- ✅ 用戶設置
- ✅ 響應式設計
- ✅ 動畫效果

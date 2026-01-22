# 學員註冊 Discord 機器人使用說明

## 功能概述

這個 Discord 機器人提供完整的學員註冊系統，包含：
- 使用 modal 表單註冊學員資料
- Valibot 表單資料驗證
- Drizzle ORM 資料庫儲存（SQLite）
- 學員資料管理功能

## 安裝與設定

### 1. 複製環境變數檔案
```bash
cp .env.example .env
```

### 2. 編輯 .env 檔案
設定您的 Discord Bot Token：
```
BOT_TOKEN=your_actual_bot_token_here
```

### 3. 安裝依賴
```bash
npm install
# 或使用 bun
bun install
```

### 4. 建置專案
```bash
npm run build
```

### 5. 啟動機器人
```bash
# 開發模式（熱重載）
npm run dev

# 生產模式
npm run start
```

## 可用命令

### `/register`
開啟學員註冊表單，填寫：
- 姓名（必填）
- 電子郵件（必填，需符合 email 格式）
- 學員編號（可選）
- 課程名稱（必填）
- 備註（可選）

### `/update`
更新已註冊的學員資料，表單會預填現有資料。

### `/profile`
查看自己的學員資料。

### `/courses`
查看所有可用課程列表。

### `/stats` (管理員)
查看學員統計資料：
- 不帶參數：顯示總體統計
- 帶課程名稱：顯示特定課程統計

## 技術架構

### 1. 資料庫層 (Drizzle ORM)
- **位置**: `src/db/`
- **Schema**: `schema.ts` 定義資料表結構
- **連接**: `index.ts` 處理資料庫連接和初始化
- **資料表**:
  - `students`: 學員資料
  - `courses`: 課程資料

### 2. 驗證層 (Valibot)
- **位置**: `src/validation/studentSchema.ts`
- **功能**: 表單資料驗證和型別安全
- **驗證規則**: 長度限制、格式檢查、必填欄位等

### 3. 服務層
- **位置**: `src/services/studentService.ts`
- **功能**: 資料庫操作封裝
- **方法**: CRUD 操作、統計查詢

### 4. 介面層
- **Modal 組件**: `src/components/StudentModal.ts`
- **命令處理**: `src/commands/studentCommands.ts`
- **表單處理**: modal 提交和驗證

## 資料流程

```
使用者輸入 /register
    ↓
顯示 modal 表單
    ↓
使用者填寫表單並提交
    ↓
Valibot 驗證資料
    ↓
驗證成功 → 儲存到 SQLite 資料庫
    ↓
顯示成功訊息
```

## 錯誤處理

1. **表單驗證錯誤**: 顯示具體的錯誤訊息
2. **資料庫錯誤**: 記錄錯誤並顯示使用者友好訊息
3. **重複註冊**: 提示使用者已註冊並提供更新選項

## 擴展建議

### 1. 新增功能
- 學員分組管理
- 課程進度追蹤
- 作業提交系統
- 成績管理

### 2. 安全性增強
- 加入角色權限檢查
- 資料加密
- 速率限制

### 3. 使用者體驗
- 加入更多表單欄位
- 檔案上傳功能
- 資料匯出功能

## 開發指南

### 新增命令
1. 在 `src/commands/` 建立新的命令檔案
2. 使用 `@Discord()` 和 `@Slash()` 裝飾器
3. 匯入並使用現有的服務和驗證

### 修改資料表
1. 更新 `src/db/schema.ts`
2. 執行資料庫遷移：
```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

### 新增驗證規則
1. 更新 `src/validation/studentSchema.ts`
2. 新增或修改 Valibot schema

## 故障排除

### 常見問題

1. **Bot 沒有回應**
   - 檢查 BOT_TOKEN 是否正確
   - 確認機器人有適當的權限
   - 檢查日誌是否有錯誤

2. **表單無法提交**
   - 確認 Discord.js 版本支援 modal
   - 檢查網路連接
   - 查看瀏覽器主控台錯誤

3. **資料庫錯誤**
   - 確認 SQLite 檔案權限
   - 檢查資料表是否存在
   - 查看資料庫連接日誌

### 日誌檢查
開發模式會顯示詳細日誌，包含：
- 資料庫初始化狀態
- 命令執行情況
- 錯誤訊息

## 貢獻指南

1. Fork 專案
2. 建立功能分支
3. 提交更改
4. 發起 Pull Request

## 授權

MIT License
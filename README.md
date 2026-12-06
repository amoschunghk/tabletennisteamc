# 🏓 香港智障人士乒乓球 C隊綜合管理系統 (HKSAPID TTC)

一個專為**香港智障人士乒乓球隊 C隊**設計的正式全端管理系統，取代原本分散於 6 個 Google Sites 的靜態網頁，提供**真實資料庫、個人帳號登入、課堂簽到、請假審批、遲到通知、教練點名報告及 CSV 匯出**，並採用 **$0/月（免費額度）** 的雲端架構。

---

## 💰 最節省成本方案 ($0 / 月)

| 項目 | 免費服務 | 免費額度（足夠 20–100 人球隊永久免費使用） |
| :--- | :--- | :--- |
| **前端 + 網站託管** | **Vercel (Hobby Plan)** | 免費 HTTPS 網址、自動部署、手機/平板/電腦響應式單一網站 |
| **資料庫 + 帳號登入** | **Supabase (Free Tier)** | 500MB PostgreSQL 資料庫、50,000 月活躍用戶、內建電郵登入及權限控制 (RLS) |

> 💡 **小貼士**：Supabase 免費版若連續 7 日完全無任何操作會自動休眠（球隊每週二、四練波正常使用就不會休眠；或可配合免費定時 ping 工具保持喚醒）。

---

## 🚀 快速開始（本地體驗 Demo 模式）

無需任何設定即可立即試用完整介面（資料暫存於瀏覽器 `localStorage`）：

```bash
npm install
npm run dev
```

打開瀏覽器前往 `http://localhost:3000`，點擊右上角「**登入 / 註冊**」，即可一鍵切換：
- **隊員視角**（陳小明 · 正選1號）：體驗課堂簽到、查看個人出席統計、申請請假、發送遲到通知。
- **教練視角**（梁金祐教練）：體驗正選/跟操點名、一鍵生成 WhatsApp 點名報告、新增課堂及提醒、審批請假、發布公告及匯出 CSV。

---

## ☁️ 正式上線步驟（$0 免費部署至 Supabase + Vercel）

### 第 1 步：建立免費 Supabase 資料庫
1. 前往 [supabase.com](https://supabase.com) 註冊免費帳號並建立新專案（Region 建議選 `Singapore` 或 `Tokyo`）。
2. 在左側選單點擊 **SQL Editor** → **New query**。
3. 將本專案中的 [`supabase/schema.sql`](./supabase/schema.sql) 全部內容貼上並點擊 **Run**。
4. 前往 **Project Settings** → **API**，記下：
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public` Key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

### 第 2 步：設定環境變數（本地測試正式資料庫）
複製 `.env.example` 為 `.env.local` 並填入上述兩個值：
```env
NEXT_PUBLIC_SUPABASE_URL=https://你的專案ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon_public_key
```

### 第 3 步：設定首位教練帳號
1. 啟動系統並註冊一個帳號（註冊時「所屬組別」選擇 **教練**）。
2. 如需將現有帳號手動改為教練，可在 Supabase **Table Editor** → `profiles` 表中將該用戶的 `role` 改為 `coach`。

### 第 4 步：免費部署至 Vercel
1. 將本專案上傳至 GitHub（免費私人或公開 repo 均可）。
2. 前往 [vercel.com](https://vercel.com) 匯入該 GitHub repo。
3. 在 **Environment Variables** 加入 `NEXT_PUBLIC_SUPABASE_URL` 與 `NEXT_PUBLIC_SUPABASE_ANON_KEY`。
4. 點擊 **Deploy**，約 1 分鐘即可獲得正式 HTTPS 網址，並可於原有 Google Sites 放上連結或直接取代！

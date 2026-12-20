# 花蓮山海 · 藍皮慢旅（Beyond the Blue — GitHub Pages 雙版本合輯）

以台灣花蓮山海為舞台的 **3D 療癒系藍皮鐵道互動場景雙版本合輯**，100% 純靜態 ES Modules、內嵌 MIT 授權 Three.js 與純 Web Audio 即時音景，**無需 Node.js / Vite / Webpack 建置，開箱即可部署至 GitHub Pages**。

---

## 合輯收錄雙版本

| 版本 | 路徑 | 視覺與互動特色 |
| --- | --- | --- |
| **清新日系動畫版** | `./anime/` | 吉卜力繪本光影、自訂雙層太平洋波浪 Shader、可進車廂靠窗看海、統一風場與列車尾流草浪、Web Audio 合成浪聲與輪軌節奏 |
| **手作紙雕微縮版** | `./papercraft/` | 印刷棉紙纖維卡紙與切邊工藝、長焦移軸微距景深（Tilt-Shift）、227 片立體書彈性鉸鏈展開動畫、氈音鋼琴與紙藝海風音景 |

兩版畫面右上角皆設有精簡的**「版本切換 / 選單」**導覽鈕，訪客可在「入口頁 ↔ 日系動畫版 ↔ 手作紙雕版」之間隨時無縫切換。

### 共同收錄五大花蓮實景地標
1. **清水斷崖**（`1`）：大理石海蝕峭壁與臨海拱形清水隧道
2. **七星潭**（`2`）：月牙礫石灘、海堤巨碑、疊石塔與白色海岸燈塔
3. **花蓮慈濟靜思精舍**（`3`）：白瓦唐風反宇飛簷大殿與金黃稻田
4. **花蓮靜思堂**（`4`）：三層反宇銅瓦重簷講堂、含苞蓮花柱頭坡道與雙蓮花池
5. **慈濟大學**（`5`）：人文校門廣場、合院式教學樓群與校旗

*(另有 `6` 太平洋海上長橋與 `7` 山海臨海小站與金針花坡，並支援 `T` 切換盛夏／黃昏、`F` 自由飛行、`P` 風景截圖、`H` 隱藏介面。)*

---

## 目錄結構

```text
Beyond the blue_GitHubPages/
├── .nojekyll               # 關閉 GitHub Jekyll，確保原樣發佈靜態檔案
├── .gitignore              # 排除系統與編輯器暫存檔
├── index.html              # 雙版本視覺入口頁（繁體中文）
├── landing.css             # 入口頁樣式（響應式、零外部相依）
├── README.md               # 本合輯說明與 GitHub Pages 上架指南
├── assets/
│   ├── preview-anime.webp       # 日系動畫版預覽圖
│   └── preview-papercraft.webp  # 手作紙雕版預覽圖
├── anime/                  # 清新日系動畫版（完整自足專案）
└── papercraft/             # 手作紙雕微縮版（完整自足專案）
```

所有內部連結與模組匯入皆採 `./` 與 `../` 相對路徑，100% 相容於 `https://<username>.github.io/<repo>/` 子路徑部署與 Linux 區分大小寫檔案系統。

---

## 本機測試方式

### 1. 直接啟動本機預覽
```bash
cd "Beyond the blue_GitHubPages"
python3 -m http.server 8000 --bind 127.0.0.1
```
瀏覽器開啟 `http://127.0.0.1:8000/` 即可體驗雙版本入口頁與兩組 3D 場景。

### 2. 模擬 GitHub Pages 子路徑（建議）
從上層資料夾啟動伺服器，可完整模擬 `github.io/<repo>/` 子路徑環境：
```bash
cd ..
python3 -m http.server 8000 --bind 127.0.0.1
```
開啟 `http://127.0.0.1:8000/Beyond%20the%20blue_GitHubPages/` 測試所有頁面與版本互切連結。

---

## GitHub Pages 上架指南（一步步操作）

1. **在 GitHub 建立新 Repository**
   - 登入 GitHub，點擊右上角 **+** → **New repository**。
   - 輸入儲存庫名稱（例如 `beyond-the-blue-hualien`），設為 **Public**（免費帳號使用 GitHub Pages 須為 Public），**不要**勾選自動建立 README 或 `.gitignore`，點擊 **Create repository**。

2. **將本資料夾初始化並推送至 GitHub**
   在終端機進入本資料夾執行（請將 `<你的帳號>` 與 `<repo名稱>` 換成實際名稱）：
   ```bash
   cd "Beyond the blue_GitHubPages"
   git init -b main
   git add .
   git commit -m "Publish Beyond the Blue dual-edition Hualien showcase"
   git remote add origin https://github.com/<你的帳號>/<repo名稱>.git
   git push -u origin main
   ```

3. **開啟 GitHub Pages 設定**
   - 進入剛建立的 GitHub Repository 頁面，點擊上方 **Settings** → 左側選單 **Pages**。
   - 在 **Build and deployment** → **Source** 選擇 **Deploy from a branch**。
   - 在 **Branch** 選擇 **`main`** 與 **`/ (root)`**，按下 **Save**。

4. **等待自動發佈並開啟網址**
   - 約 1–2 分鐘後，GitHub Pages 頁面上方會顯示發佈成功的網址：
     `https://<你的帳號>.github.io/<repo名稱>/`
   - 即可分享給朋友於電腦或手機瀏覽器免安裝體驗！

---

## 授權說明

- 內嵌之 Three.js 引擎遵循 MIT 授權（詳見 `anime/src/vendor/THREE-LICENSE.txt` 與 `papercraft/LICENSE-VENDOR.txt`）。

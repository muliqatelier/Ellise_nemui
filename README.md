# 歌回檢索網站 v1.0
所有範例皆為虛構。正式公開前請替換資料，並刪除 index.html 中 class="notice" 的示範提示及 DEMO 字樣。

## 部署
1. 在 https://github.com/new 建立 Public repository。
2. 解壓 ZIP，將其中五個檔案直接上傳到 repository 根目錄（不要多包一層資料夾），Commit changes。
3. Settings → Pages → Deploy from a branch → main → / (root) → Save。
4. 等待部署，從 Pages 頁面開啟網址。

## 更新資料
以 Excel 開啟 songs.csv（若亂碼，使用資料→從文字/CSV，選 UTF-8）。保留首列日文欄名及順序。每筆演唱一列。日期用 YYYY/MM/DD，時間用 HH:MM:SS（建議將時間欄設為文字）。最後一欄填公開 YouTube 影片網址，網站會自動附加開始秒數。另存 CSV UTF-8，覆蓋 GitHub 上的 songs.csv 並提交。請勿放入私人資料；公開 CSV 可被下載。

## 本機測試
直接雙擊 HTML 可能因瀏覽器限制而無法讀取 CSV。若已安裝 Python，在此資料夾執行 python -m http.server 8000，再開啟 http://localhost:8000 。

## 功能
多關鍵字搜尋、歌手及日期篩選、欄位排序、分頁、統計、YouTube 時間跳轉。無外部 JavaScript 套件。預設日文介面。未提供線上編輯後台。

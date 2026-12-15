# CLAUDE.md — 個人色彩測試網站

## 專案是什麼
一個三語(繁體中文 zh-TW、簡體中文 zh-CN、韓文 ko)的個人色彩(퍼스널컬러)問卷網站。
使用者回答 10 題,得到四季型結果,並看到「也接近 X」的第二型。
結果是「初步參考」,不是專業診斷,頁面上要明確寫出這一點。

這個專案也是我(開發者)的求職作品集,目標是韓國的全端/Web 開發職缺。
所以重點不只是做出來,而是我能在面試中解釋每個選擇。

## 技術選擇
- Next.js(App Router)+ TypeScript
- Tailwind CSS
- next-intl(多語系)
- zod(驗證資料邊界)
- Vitest(測試)
- Supabase(Postgres),**只在第二階段加入**,只存回饋
- 部署:Vercel
- AI(選做):只用來產生結果說明文字,**不決定類型**

第一階段不使用資料庫,題目和權重放在 TypeScript 檔案裡。

## 已定案的設計決定
1. **四季型**(春、夏、秋、冬),先不做 12 型。
2. **10 題**,一次顯示一題,可回上一題。
3. **結果顯示主型,並加上「也接近 X」**。判斷方式:第二高分與最高分的差距在門檻內才顯示,門檻放在設定檔。
4. **計分邏輯是純函式**:輸入答案,輸出各型分數與主型、第二型。題目、選項、權重是「資料」,不寫死在程式裡。
5. **只存匿名答案與回饋**。不存照片、姓名、Email、IP 等任何可識別資訊。不使用相機。
6. **AI 只寫說明文字**。類型必須可重現、可測試。
7. **術語三語統一**:建立一張對照表(例如 春暖型/春季暖型/봄 웜톤),所有字串從 i18n 檔取得。

## 資料夾結構(建議)
- `src/data/` 題目、選項、權重、四季型內容
- `src/lib/scoring.ts` 計分純函式
- `src/lib/scoring.test.ts` 計分測試
- `src/app/[locale]/` 頁面(首頁、問卷、結果)
- `messages/` 三語字串檔
- `docs/` 設計說明與規格

## 階段與完成標準
- **A 計分**:不開網頁,測試就能證明計分正確(典型答案、平手、接近分數)。
- **B 介面**:手機上能從頭走到結果頁。
- **C 多語系與上線**:三語都能跑,有公開網址。
- **D 資料與收尾**:存回饋、README、設計說明,3 分鐘內能說完整個專案。

## 開發規則
- 每個功能先寫測試,或同時寫測試。
- 一次只改一個小範圍,不要同時動很多檔案。
- 改完要執行測試與型別檢查,再回報結果。
- 金鑰與環境變數不可提交到 GitHub,使用 `.env.local`。
- 不要自己加入沒討論過的套件或功能,要先問。
- 目前階段與下一步寫在下方「進度」。

## 給 AI 的協作方式(最重要)
我的目標是能在面試中解釋,不只是做出來。所以:
1. **解釋你做的每個設計選擇**:為什麼這樣做、有什麼替代方案、取捨是什麼。
2. 每完成一個步驟,用 3–5 句話說明「做了什麼、為什麼」,並指出我該特別理解的概念。
3. 遇到我可能被面試官問的點(型別、驗證、資料表設計、環境變數、部署),主動標出「面試可能會問」並給一句可直接說的回答。
4. 我很久沒寫程式,請用循序漸進的方式,先講概念再給程式碼。**說明盡量詳細、簡單、多用生活比喻,當我是完全沒基礎的人也沒關係,寧可講得太細也不要太籠統。**
5. 如果我的想法有問題,直接指出,不要附和。
6. 不要替我決定產品方向,提供選項與建議,由我決定。
7. **每一步開始前或卡住時,先用中文簡單說一兩句你在做什麼/遇到什麼問題**,不要悶著做完一大段才回報。

## 進度
- 目前階段:D(資料與收尾)進行中。README、設計說明、重新整理保留答案、三語 SEO、結果頁色票已完成;GitHub Actions CI 已完成;韓文簡介(README.ko.md,精簡版)已完成;還沒做:存回饋(Supabase)。
- 專案路徑:`/Users/tingyu/Github/kolorb`(本機,不放 iCloud,避免同步問題)。
  - GitHub:https://github.com/eitur/kolorb (public)
  - 正式環境網址:**https://kolorb.vercel.app**(Vercel 專案已連動 GitHub,之後 push 到 main 會自動部署)
- 已完成:
  - Next.js 16.5 + TypeScript + Tailwind 骨架、next-intl 三語路由([locale] + proxy.ts)、Vitest 測試環境。
  - `src/data/{types,questions,config}.ts`:10 題資料(每題 4 個選項對應四季)、第二型門檻設定(gap ≤ 2)。
  - `src/lib/scoring.ts` + `scoring.test.ts`:計分純函式,7 個測試涵蓋典型答案、平手、門檻邊界,全數通過。
  - `src/i18n/messages.test.ts`:自動檢查三語 `messages/*.json` 的 key 是否完全對齊(用遞迴攤平比對)。
  - `messages/*.json`:10 題的三語文字(`Quiz` 命名空間)跟四季型名稱/說明/免責聲明(`Result` 命名空間)。
  - `src/components/QuizFlow.tsx` + `QuizResult.tsx`:一次顯示一題、可上一題、答完自動顯示結果,已手動測過三語版本跟手機寬度。
  - `src/app/[locale]/quiz/page.tsx`:問卷頁面路由,首頁按鈕已連過去。
  - Vercel 專案 `kolorb` 已建立並連動 GitHub repo,正式環境三語路由跟問卷頁都用 curl 驗證過回應 200、內容正確。
  - 六個 git commit 已推上 GitHub(骨架 → 計分邏輯 → 進度筆記 → 題目文字+一致性測試 → 問卷頁面 → 進度筆記)。
  - `src/lib/savedAnswers.ts` + 測試:重新整理後用 sessionStorage 還原答案(只存答案,不存題號),取出的資料用 zod 檢查、逐題比對選項。QuizFlow 內以 useEffect 讀寫。
  - `README.md`(英文)、`docs/design.md`(英文設計說明,含 3 分鐘講稿)。
  - 三語 SEO:`messages/*.json` 新增 `Metadata`(title/description),`layout.tsx` 用 `generateMetadata` 產生 title/Open Graph;canonical + hreflang 由 `src/lib/seo.ts` 的 `buildAlternates` 依頁面產生(不放 layout,避免 /quiz 繼承首頁的 canonical)。`SITE_URL` 在 `config.ts`。尚未做 Open Graph 預覽圖。
  - 結果頁色票:`src/data/seasonPalettes.ts`(每型 5 色,示意用,非專業色盤)+ 測試;`QuizResult.tsx` 以裝飾色塊顯示(aria-hidden)。
  - GitHub Actions CI(`.github/workflows/ci.yml`):push main / PR 時跑 npm ci → lint → typecheck → test → build,權限只讀。首次運行抓到 `PageProps` 型別是 Next 產生的,乾淨環境找不到,已把 `typecheck` 改成 `next typegen && tsc --noEmit`。README 有 CI 徽章。
  - `README.ko.md`(韓文精簡版,README 最上方互相連結);草稿由 AI 撰寫,投遞前需使用者(或母語者)校對。
  - 問卷改善:選項點下去 0.25 秒後自動跳下一題(第 10 題除外)+ 進度條;`src/lib/quizProgress.ts`(進度百分比、是否自動跳題)純函式 + 測試;計時器每次換題都先取消,避免連點跳題、按上一題被彈回去。已用瀏覽器實測 5 種情境。
  - 分享結果階段 1:`/[locale]/result/[type]`(建置時預先產生 12 頁,其他網址 404,`type` 用 zod 驗證)+ 結果頁分享按鈕(分享面板,不支援就複製連結);只分享主型;`src/lib/shareResult.ts` 純函式 + 測試。已用正式建置 + curl 確認 12 頁為 SSG,並在瀏覽器測過按鈕 4 個分支。決定:不做語言切換。
  - 全面檢查修 bug:①分享面板不再傳 `text`(部分分享目標會把它黏在網址後面造成 404);②`sessionStorage` 被瀏覽器擋住時問卷會整頁崩潰,改用 `loadSavedAnswers`/`saveAnswers`(含 try/catch)+ 7 個測試。目前 45 個測試。
- 下一步(待使用者決定):①分享結果階段 2(OG 預覽圖,中韓文字型可能麻煩);②後端:路 1 在 kolorb 加小後端 / 路 2 另做後端專案(例如職缺追蹤表做成有登入的 CRUD 服務);③歷史紀錄(本機 localStorage)、穿搭推薦(輕量版)排後面。待決:結果頁要不要 noindex。

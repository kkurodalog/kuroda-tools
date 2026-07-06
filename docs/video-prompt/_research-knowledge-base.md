# risa-video-prompt-cases — 動画生成プロンプト 実使用事例・作法・モデル差 知識ベース（F1）

> 第3弾候補「動画作成用プロンプト（Web制作用途の短尺クリップ特化）」F1 リサーチ。担当: Risa（コンテンツ部）。
> 目的＝**実際に使われている動画プロンプトの作法・カメラ/モーション語彙・モデル別差**を集め、写真ツール（`docs/ai-image-prompt/_research-knowledge-base.md`）と同じ「症状→指定→日英語彙→出典」型の**辞書の種**にすること。
> レーン固定＝**Web制作用途の短尺クリップ**（ヒーロー背景動画・アンビエントループ）。SNS縦動画・解説動画は対象外（plan A2）。
> 収集日: 2026-07-06 / **情報の賞味期限に注意**（モデル世代・無料枠制約は変動が激しい。年付き・断定回避）。

---

## 0. 凡例（事実と推測の区別）

- **【事実】** = 収集した記事に明記されていた作法・語彙・数値（出典URL付き）。
- **【解釈】** = Risa が Web短尺レーン／二層構造にマッピングするために加えた整理・仮説。F2 実機検証で確定すべきもの。
- **語彙は英語/日本語を併記**。動画AIは**英語プロンプトの方が精度が高い**が複数ソースで一致（写真ツールと同じ／§7）。日本語は可読性用に拾う。
- **モデル非依存の自然文を基本**。Kling `Camera circles`・Runway のキーワード・Pika のキーフレーム等の固有作法は §7 に隔離して「注記レベル」で扱う（写真ツールの MJ `--ar` 隔離と同じ手／plan A4）。
- **[HERO]マーク** = Web短尺（ヒーロー背景・アンビエントループ）で特に有効そうな語彙・作法。汎用動画一般論と区別するための印。

---

## 1. リサーチ概要 / 対象クエリ

### 検索クエリ（実行済み）
- `AI video generation prompt structure camera movement subject action motion lighting best practices 2026`（構造の作法）
- `Kling AI prompt guide camera movement dolly zoom pan push in formula 2026`（Kling作法）
- `Google Veo 3 Flow prompt writing guide camera motion cinematic subject action`（Veo/Flow作法）
- `Runway Gen-3 Gen-4 prompt guide camera motion keywords ambient loop`（Runway作法）
- `AI video seamless loop ambient background hero video prompt tips subtle motion cinemagraph 2026`（**Web短尺の核＝ループ/背景**）
- `Kling Pika Runway Veo free tier limits 2026 watermark resolution seconds credits`（無料枠制約）
- `動画生成AI プロンプト 書き方 カメラワーク 被写体 動き Kling Veo コツ`（日本語ソース）
- `AI video prompt limit one motion subject action camera movement most important lever`（**効く型仮説の裏取り**）

### 収集の網羅状況（task 4項目別 / 厚薄）
| # | task項目 | 厚さ | 所見 |
|---|---|---|---|
| 1 | プロンプト構造の作法 | ◎ 厚 | 複数フォーミュラ（SAEC / 6-step / Kling 5-part / Veo 7要素）が収束。写真との差分＝時間軸（§2/§3） |
| 2 | カメラ/モーション語彙集 | ◎ 厚 | 12カメラワークの英語定番句＋日本語対が揃う。速度修飾の重要性も一致（§4/§5） |
| 3 | モデル別作法差 | ○ | Kling/Veo/Pika/Runway の作法・固有機能・無料枠が揃う。ただし無料枠は変動大＝賞味期限注意（§7） |
| 4 | 「効く型」仮説の裏取り | ◎ 厚 | 「カメラ or 被写体アクションのどちらか一方で駆動」「動きは1つに絞る」が複数ソース一致＝仮説を**支持**（§8） |

**総括**: Web短尺レーンに直結する **ループ/アンビエント背景の作法**（§6）と、**支配的レバー仮説の裏取り**（§8）が◎で厚く拾えた。薄いのは無料枠の当該時点値（変動が激しいためF2着手時に再確認＝U-4）。

---

## 2. 写真プロンプトとの差分（＝時間軸＝動きの記述が増える）

> 【事実・クロス確認】写真プロンプトとの最大の違いは「**時間軸＝何がどう動くか（被写体アクション）／カメラがどう動くか（カメラワーク）／どのくらいのペース・尺で**」を書き足す点。静止画の「被写体・光・構図・質感」はそのまま土台として残り、その上に**モーション記述の層**が乗る（gptprompts, truefan, ai-keiei で一致）。

| 層 | 写真プロンプト | 動画プロンプトで追加される要素 |
|---|---|---|
| 被写体 | 被写体・主題（静的） | ＋**被写体アクション**（歩く/振り向く/湯気が立つ 等・時間で変化） |
| カメラ | 構図・アングル（静的） | ＋**カメラの動き**（pan/dolly/orbit 等＝時間で視点が動く） |
| 時間 | （無し） | ＋**尺・ペース・速度修飾**（slow/steady/rapid・5〜15秒） |
| 音 | （無し） | ＋**環境音**（一部モデルはネイティブ生成＝Runway/Veo・§7） |

> 【事実】「時間やカメラワークを明示しなければ『静止した映像』や『不自然な動き』が生成される」（ai-keiei 日本語）。「camera が動いてほしいなら明示的に書け。書かないと Veo は static か微かな手ぶれにデフォルトする」（invideo/Veo）。**＝動画では"動き"を書かないと動かない**が最重要の差分。

---

## 3. プロンプト構造の作法（複数フォーミュラの最大公約数）

> 【事実】各社/各記事のフォーミュラは呼び名が違うが**構成要素はほぼ同じ**。最大公約数＝**被写体 → 被写体アクション → 環境/シーン → カメラの動き → 雰囲気/ライティング → スタイル/尺**。

| フォーミュラ | 構成 | 出典 |
|---|---|---|
| **SAEC** | Subject–Action–Environment–Cinematics | gptprompts, truefan |
| **6-Step** | Subject → Action → Environment → Camera → Style → Constraints（60〜100語） | apiyi(Seedance), truefan |
| **Kling 5-part** | Camera Movement + Scene Setup + Subject Action + Vibe/Lighting + Time/Audio（別表記: Subject / Subject Movement / Scene / Camera Language / Lighting+Atmosphere） | glbgpt, atlascloud, veed |
| **Veo 7要素** | Shot framing & motion / Style / Lighting / Character / Location / Action / Dialogue | Google DeepMind 公式 |
| **日本語 3要素** | シーン記述・スタイル詳細・モーション指示 | ai-keiei, logicalyze |

### 3-1. 語数・語順の作法（複数ソース一致）
- **【事実】語数は 60〜120語がスイートスポット**。「80〜100語を超えると出力品質が落ち始める（モデルの注意が分散）」（truefan）、「80〜120語以内」（日本語 comfystudio）。→ **写真より短く保つ**のが定石。【解釈】Web短尺は要素が少ない（背景ループ）ので**さらに短くできる**＝二層構造のコアを小さくできる材料。
- **【事実・注意＝ソース間で割れる】カメラ指示の置き場所**:
  - Kling系は「**カメラ指示は最後**に置く。先にシーンを作らせてから動かす」（glbgpt）。
  - 逆に汎用ガイドは「**カメラの動きは最初の2文**に置き、競合するアクションを削る」（cliptrend）。
  - → 【解釈】**モデルにより最適位置が違う可能性**＝F2 実機検証の論点（U-1）。辞書は語順を差し替え可能な構造にすべき（写真 spec §4-1 の固定語順と同じく、動画は語順自体が要検証）。
- **【事実】速度修飾を必ず添える**: 「`slow pan right` は `pan right` を上回る」「方向だけより方向＋速度が効く」（cliptrend, vidu）。**速度語（slow / steady / smooth / gradual / rapid）1語をカメラ・アクションに添える**のが定番。

### 3-2. ポジティブ記述優先（ネガティブは弱い）
- 【事実】「一般にポジティブなモーション指示がネガティブの長いリストより効く」（gptprompts）。「Runway Gen-4 はネガティブ記述**非対応**で、逆の結果を生むことがある」（Runway公式/queststudio）。→ 【解釈】写真ツールの「ネガティブ別欄」は**動画では重要度が下がる**。Kling等ネガティブ欄を持つモデル向けの注記レベルに留めるのが妥当（§7）。

---

## 4. カメラワーク語彙集（日英対・Web短尺マーク）

> 【事実・クロス確認】カメラワークは**ハリウッドの伝統用語をそのまま使うのが最も効く**（「"cinematic movement" はモデルに何も伝わらない。"slow dolly-in" は具体的に伝わる」＝glbgpt, atlabs）。以下は letsenhance の12種＋Kling/日本語ソースの定番句を統合。速度語を添える前提。

| optionKey候補 | 英語プロンプト句（主） | 日本語 | 用途・効果 | [HERO]適性 |
|---|---|---|---|---|
| static | `static shot, locked-off camera, no camera movement` | 静止（固定） | 動くのは被写体・環境のみ。**ループの大前提** | **[HERO]◎**（ループ必須） |
| pan | `slow pan left / pan right` | パン（左右首振り） | 横方向に視点移動。背景を舐める | [HERO]○（緩速なら） |
| tilt | `tilt up / tilt down` | ティルト（上下振り） | 高さ・スケールを見せる | △ |
| push_in | `slow push in / slow dolly in` | 押し込み（ドリーイン） | 被写体に寄る＝親密さ・強調 | ○（緩速・非ループ背景） |
| pull_back | `pull back / slow dolly out` | 引き（ドリーアウト） | 引いて文脈を見せる | ○ |
| truck | `truck left / truck right` | トラック（平行移動） | カメラごと横スライド | ○ |
| pedestal | `pedestal up / pedestal down` | ペデスタル（垂直移動） | エレベーター的上下 | △ |
| tracking | `tracking shot, following the subject` | 追従（トラッキング） | 動く被写体に速度を合わせて追う | △（被写体主役向き） |
| orbit | `slow orbit clockwise, circling the subject` | オービット/サークル | 被写体を中心に周回＝躍動感・立体感 | ○（商品360°ループに好適） |
| crane | `crane up / boom down` | クレーン（ブーム） | 高所から俯瞰へスイープ | △ |
| aerial | `aerial drone shot, sweeping` | 空撮/ドローン | 高高度の掃引パース | ○（風景ヒーロー） |
| pov | `POV shot, first-person` | POV（一人称） | キャラ視点 | ✕（解説向き・対象外寄り） |
| rack_focus | `rack focus, shifting sharpness to background` | ラックフォーカス | 前後のピント移動 | ○（微モーション演出） |
| crash_zoom | `crash zoom, lightning fast` | クラッシュズーム | 急速ズーム＝瞬間的エネルギー | ✕（ループ・背景に不向き） |
| dolly_zoom | `dolly zoom in / dolly zoom out`（Kling 3.0対応） | ドリーズーム（めまい効果） | 前後移動＋逆方向ズーム＝眩暈/拡張 | ✕（演出強すぎ） |

> 【事実】上記の英語定番句は letsenhance（12種の正確句）・cliptrend・Kling系ガイド・日本語 dummy_nator で重複一致。**方向は具体化する**（「orbit the subject」ではなく「camera begins front-facing eye level and orbits to rear three-quarter」＝始点と終点を書く／truefan）。
> 【解釈・HERO】Web短尺ヒーロー背景で有効なのは **static（ループ）＞ 緩速 pan/orbit/push ＞ 引き**の系統。crash zoom・dolly zoom・POV は演出が強すぎ or 対象外。**[HERO]◎ は static 一択に近い**（§6 の裏付けあり）。

---

## 5. 被写体アクション／モーション語彙（＝時間軸のもう一つのレバー）

> 【事実】被写体アクションは「時間的な言葉で動きを描く」のが定石。「`a man running` ではなく `a man sprinting with visible muscle tension and heavy breathing`」（truefan）。**時間キュー**（`gradually revealing` / `sudden transition to` / `slowly emerging from shadow`）でペース＝リズムを制御（gptprompts）。

### 5-1. Web短尺（背景・アンビエント）で効く「定常状態」アクション [HERO]
> 【事実・§6と直結】ループに向くのは「**世界が永遠に留まれる定常状態**の動き」＝方向性のある物語（始まり・中間・終わり）を持たない反復モーション。

| 英語句 | 日本語 | [HERO] |
|---|---|---|
| `steam rising steadily` | 湯気が立ち上る | ◎ |
| `rain falling / rain streaks on glass` | 雨が降る/ガラスの雨滴 | ◎ |
| `fire flickering / candle flame flicker` | 炎/ロウソクの揺らぎ | ◎ |
| `clouds drifting slowly` | 雲がゆっくり流れる | ◎ |
| `water rippling / flowing water / ocean light` | 水面のさざ波/流水/海の光 | ◎ |
| `dust particles floating in light` | 光の中を漂う埃 | ◎ |
| `neon flickering` | ネオンの明滅 | ○ |
| `swaying trees / grass in breeze` | 風に揺れる木/草 | ○ |
| `slow rotation, full 360° turn`（商品） | ゆっくり360°回転 | ○ |

### 5-2. 避けるアクション（ループ・背景に不向き）
- 【事実】「明確な始まり・中間・終わりを持つもの＝キャラの歩行・カメラの押し込み・日の出はスキップ。方向性のアーク（弧）がシームレスな折り返しを妨げる」（veo3ai loop）。→ 【解釈】**人物の一回性アクションは Web背景レーンでは基本外す**（＝対象外の SNS/解説動画向き）。

---

## 6. ★Web短尺の核★ ループ／アンビエント背景の作法（症状→指定→日英句→出典）

> レーン固定の中核。ヒーロー背景・アンビエントループを「安定して」作るための作法。**これが本ツールの差別化ポイント**になり得る（汎用動画ツールが薄い領域）。複数ソース（veo3ai loop / 一般loop検索 / fluxnote / myup）でクロス確認。

| 狙い | 指定（craft） | 英語句（主） | 日本語 | 出典数 |
|---|---|---|---|---|
| ループの大前提＝カメラを固定 | **カメラを完全固定**（パン・ブレを禁止） | `static locked-off camera, no camera movement`, `camera is fixed on a tripod, completely static`, `camera holds identical framing at start and end` | 三脚固定・カメラは一切動かさない・始点と終点で同一フレーミング | 3+（veo3ai, 一般loop, fluxnote） |
| 折り返しの明示 | **ループ用キーワード**を入れる | `seamless loop`, `seamless looping background`, `infinite loop`, `perfectly looping`, `no beginning or end`, `continuous, self-repeating` | シームレスループ、無限ループ、始まりも終わりもない、連続・自己反復 | 3+（veo3ai, 一般loop, myup） |
| ちらつき防止 | **露出/色/光を一定に** | `constant lighting, exposure, and color throughout` | 通して一定のライティング・露出・色 | 2（veo3ai, 一般loop） |
| 定常状態のモーション | 反復する自然現象を選ぶ（§5-1） | `flickering fire`, `falling rain`, `drifting clouds`, `rippling water`, `floating particles` | 炎の揺らぎ/雨/流れる雲/さざ波/漂う粒子 | 3+（veo3ai, 一般loop, nightcafe） |
| 破綻回避 | シンプルな背景＋一点の動き（シネマグラフ思考） | `simple background with one steady moving element` | シンプルな背景＋一つの安定した動く要素 | 2（一般loop, nightcafe cinemagraph） |
| Web実装の狙い | 控えめ・非邪魔なアンビエント | `subtle, ambient motion`（サイトのヒーロー用） | 控えめでアンビエントな動き | 2（一般loop, sifuyik） |

> 【事実・クロス確認】「**camera を固定 ＋ 定常状態の動き ＋ ループ用キーワード ＋ 露出/色を一定**」の4点セットが、複数ソースで一致するループ安定化の最大公約数。cinemagraph（写真の一点だけ動かす）思考＝「シンプル背景＋反復モーションが最も滑らかに折り返す」（nightcafe）。
> 【解釈・最重要】**Web短尺レーンでは「カメラの動き」の支配的な最適解は "動かさない（static）"** という逆説がある。§4 の華やかなカメラワークは"非ループの短尺ヒーロー"向けで、"ループ背景"では static が主役。→ **二層構造のコアは「ループ or 非ループ」の分岐が先に来る可能性**（写真ツールの被写体分岐に相当＝F2論点 U-1）。

---

## 7. モデル別作法差（Kling / Veo・Flow / Pika / Runway）＋無料枠制約

> 【事実】各モデルの作法・固有機能・無料枠。**無料枠は変動が激しい**（2026-07時点・要 F2 再確認＝plan U-4）。数値は複数ソースで割れる箇所があり★印で注記。

### 7-1. 作法・固有機能の差

| モデル | プロンプト作法 | 固有機能・記法（注記レベルに隔離） | ネガティブ |
|---|---|---|---|
| **Kling**（主軸） | 5-part 構造（Camera+Scene+Action+Vibe+Time）。**カメラ指示は文末**推奨。英語推奨 | `Camera zooms up/out`, `Camera circles`, `dolly zoom in/out`（3.0対応）等の**明示カメラ句**に強い。Image-to-Video が主用途 | **ネガティブ欄あり**（写真ツールのネガティブ運用が流用できる唯一系統） |
| **Google Veo / Flow**（副軸・無料Veo） | 7要素（framing&motion/style/light/character/location/action/dialogue）。**動きは明示必須**（書かないと static/微手ぶれ）。「引く」等は独立した文で | Flow＝Veo専用の映像制作UI（Scenebuilder でショット結合・Asset管理で一貫性・カメラ制御）。**環境音ネイティブ生成** | 記述は UI/パラメータ側。本文はポジティブ自然文 |
| **Pika**（補助） | 全体プロンプトは1〜2文で「シーン＋モーション＋カメラ挙動」を簡潔に（例: `soft camera shake, warm cinematic lighting, gentle floating`） | **Pikaframes**＝最大5キーフレーム・区間ごとにプロンプトと尺を設定（〜25秒）。区間ごとに `slow zoom`/`fast pan` を割当。seed 固定で再現性 | 明確な記載少 |
| **Runway**（参考） | **シンプルさを好む**（simple から始めて足す）。**モーション記述に集中**（見た目描写よりどう動くか）。**ネガティブ非対応** | Gen-4 のキーワード: `low/high angle`, `overhead`, `FPV`, `handheld`, `wide angle`, `close up`, `macro`, `tracking`, `over the shoulder`。**環境音ネイティブ生成**（雨/風/雑踏を自動同期） | **非対応**（逆効果の恐れ） |

> 【事実】「英語プロンプトの方が精度が高い」は日本語・英語両ソースで一致（写真ツールと同じ）。「カメラ用語は伝統的ハリウッド語を使う」も Kling/汎用で一致。
> 【解釈】**モデル非依存の自然文＋明示カメラ句を本体**にし、Kling のネガティブ欄・Pika のキーフレーム・Flow の Scenebuilder・アスペクト比等は**注記で逃がす**設計が妥当（写真 spec §8 と同型／plan A4）。ネガティブは Kling のみ本気で効く＝写真ツールのネガティブ別欄は**動画では大幅縮小 or 注記化**。

### 7-2. 無料枠制約（2026-07時点・★変動大・要F2再確認）

| モデル | 無料枠 | 尺 | 解像度 | 透かし | 出典 |
|---|---|---|---|---|---|
| **Kling**（主軸） | **66クレジット/日**（24hリセット・繰越なし／1日1〜6本） | 5秒 | 720p | ★ソース間で割れる（「無料は透かしあり」説と「Klingは透かしなし」説が併存） | whichoneisreal, aitoolanalysis |
| **Veo 3.1 / Flow** | 100クレジット/月（Google Gemini経由） | 短尺 | — | **透かしなし**（ソースにより／2026-04時点は「全社透かしあり」説も） | whichoneisreal, evolink |
| **Pika** | 80クレジット/月 | **5秒ハード上限** | **480pのみ** | 透かしなし（※ソースにより） | whichoneisreal |
| **Runway** | 125クレジット（**一回きり**・月次でない） | 短尺 | — | ★ | whichoneisreal |

> 【事実・★要注意】「2026年4月時点で主要動画AIは全て無料枠に可視透かしを付ける／透かしなしは有料のみ」という総括ソース（whichoneisreal）と、「Runway/Kling基本アクセスは枠内で透かしなし」という個別ソースが**矛盾**。→ **両論併記**。無料枠・透かしは規約変更が頻繁なため、**F2 実機着手時に各サービスで実確認する**（plan U-4）。
> 【解釈】検証スタックは plan A6 の通り **Kling無料枠＝主軸／Flow（無料Veo）＝副軸／Pika（無料5秒）＝補助**。尺5秒はどのモデルも共通の実質上限＝**Web短尺ループ（数秒ループ）はこの制約と相性が良い**（長尺不要）。

---

## 8. 「効く型」仮説の裏取り／反証材料

> plan A5/U-1 の仮説＝「**カメラの動き**」と「**被写体アクション**」が動画の支配的レバー。二層構造のコア＝被写体＋カメラの動き1つ＋雰囲気。

### 8-1. 仮説を【支持】する所見（複数ソース一致）
- 【事実】**「カメラか被写体か、どちらか一方でショットを駆動する。両方はやらない（特別な空間的理由がない限り）」**（cliptrend）。→ 支配的レバーは確かにこの2つで、**さらに"1ショット1ジョブ"＝片方に絞る**のが安定の鍵。
- 【事実】**「1世代につきカメラアクションは1つ」**（cliptrend, letsenhance）。dolly＋pan が要るなら別々に生成して繋ぐ。「1つの動き＋1つの修飾語がスイートスポット（`smooth dolly`）／`smooth aggressive rapid dolly` は矛盾ノイズ」。
- 【事実】**「動きは1〜2個に絞る」**（日本語 comfystudio）。「2〜3個までは組めるが、3つを超えるとモデルが破綻し単純解に落ちる」（cliptrend）。
- 【事実】**「camera move は最初の2文に置き、競合アクションを削る。カメラ motion をショットリストのように扱う＝主要な構図ツール」**（cliptrend）＝カメラの動きが第一レバーであることを明示。
- 【事実】「時間・カメラワークを明示しないと静止 or 不自然な動きになる」（ai-keiei）＝**この2レバーを書くこと自体が成否を分ける**。

> 【解釈】**仮説は強く支持される**。ただし重要な補正＝「カメラの動き」と「被写体アクション」は**足し合わせるのではなく、どちらか一方をそのショットの主役に選ぶ**のが定石。→ 二層構造のコアは「**このクリップはカメラ主役 or 被写体主役 or 静止ループ**」の三択分岐が先に来る設計が有力（写真ツールの person/object/scene 分岐に相当）。

### 8-2. Web短尺（ループ）における【反証・逆説】
- 【事実】ループ/アンビエント背景では**「カメラを動かさない（static）」が最適解**（§6・veo3ai loop, fluxnote）。→ 「カメラの動きが支配的レバー」仮説は**"非ループの短尺ヒーロー"では成立するが、"ループ背景"では『動かさない』が正解**という逆転がある。
- 【解釈】したがって Web短尺レーンの支配的レバーは用途で割れる:
  - **ループ背景**: 支配的レバー＝**被写体/環境の定常モーション**（camera は static 固定）。
  - **非ループの短尺ヒーロー**: 支配的レバー＝**カメラの動き1つ（緩速）＋被写体アクション1つのどちらか主役**。
- → **F2 実機検証は「ループ／非ループ」で縦スライスを分けるべき**（U-1/U-2 の設計材料）。

---

## 9. spec化・F2に向けた論点・★要確認

### 9-1. F2/spec で確定すべき設計論点
1. **用途分岐が先**: 「ループ背景 or 非ループ短尺ヒーロー」を②の前に聞く分岐が有力（写真ツールの被写体分岐に相当）。ループ選択で §6 の4点セット（static固定＋定常モーション＋ループ語＋露出一定）を既定投入、非ループでカメラワーク選択肢を開く。
2. **支配的レバーは"1つ選ぶ"UI**: カメラの動きと被写体アクションを**足し算させない**。1ショット1ジョブを UI で誘導（「主役はカメラ？被写体？」）。
3. **速度修飾を必須添え**: カメラ/アクションに slow/steady/smooth 等1語を必ず付ける辞書構造。
4. **語順は差し替え可能に**: カメラ指示の最適位置がモデルで割れる（Kling=文末／汎用=文頭）＝F2で実機判定。辞書は語順可変（写真 spec §4-1 は固定だったが動画は要検証）。
5. **ネガティブは縮小**: 動画ではポジティブ優先・Runway非対応。ネガティブ別欄は Kling向け注記レベルに縮小（写真ツールから最も変わる点）。
6. **モデル固有記法の隔離**: Kling明示カメラ句・Pikaキーフレーム・Flow Scenebuilder・環境音・アスペクト比＝注記で逃がす（写真 spec §8 と同型）。
7. **尺は短く（5秒前提）**: 無料枠共通の5秒上限＝Web短尺ループと好相性。尺・ペースは深掘り層。

### 9-2. 不足・薄い領域（正直な未達）
- **実機での効き確認は未実施**（本フェーズはWeb収集のみ）。写真ツールの教訓（机上→実機書き換え）通り、**F2で「ループ背景1本」を縦スライス実生成して§6の4点セットが効くか当てる**のが必須ステップ。
- **無料枠・透かしの当該時点値が不確定**（§7-2・ソース間矛盾）＝F2着手時に各サービス実確認（U-4）。
- **モデル別のカメラ句の効き差は記事ベース**（Kling `Camera circles` が Veo でも同じ句で効くか等は未検証）。

### 9-3. ★要確認（黒田さん / F2着手前）
- **★1**: 本知識ベースは全てWeb記事ベース＝**実機未検証**。F2で「ループ背景」1レバーを無料モデル（Kling主軸）で縦スライス実生成し、§6の4点セット＋支配的レバー三択の効きを確定してよいか（U-1/U-2）。
- **★2**: 用途分岐（ループ/非ループ）をツールの最上流に置く設計の是非。ループ特化に絞るなら「アンビエント背景ジェネレータ」として更に尖らせる選択肢もある（汎用動画ツール回避＝plan A2 と整合）。
- **★3**: ネガティブ別欄を動画版で持つか（Kling専用注記に縮小するか）。写真ツールからの最大の設計変更点。

---

## 主要出典一覧（クロスチェック元）

**プロンプト構造・作法（英語）**
- Gptprompts (AI video prompts): https://gptprompts.ai/ai-video-prompts
- TrueFan (AI Video Prompt Engineering 2026): https://www.truefan.ai/blogs/ai-video-prompt-engineering-2026-guide
- Apiyi (Seedance 2.0 6-step formula): https://help.apiyi.com/en/seedance-2-0-prompt-guide-video-generation-camera-style-tips-en.html
- Digen (Text to Video AI Prompt Guide): https://resource.digen.ai/text-to-video-ai-prompt-guide/

**カメラワーク語彙**
- LetsEnhance (12 essential camera movements): https://letsenhance.io/blog/all/ai-video-camera-movements/
- Cliptrend (camera movement prompts / one-motion): https://cliptrend.ai/blog/ai-video-camera-movement-prompts
- Imagine.art (50 camera movement prompts): https://www.imagine.art/blogs/ai-camera-movement-prompts
- Vidu (smooth motion / motion control): https://www.vidu.com/blog/smooth-motion-ai-video

**Kling**
- glbGPT (Kling 3.0 prompt guide 2026): https://www.glbgpt.com/hub/kling-3-0-prompt-guide-for-better-ai-videos/
- AtlasCloud (Kling formula+examples): https://www.atlascloud.ai/blog/guides/kling-ai-video-prompt-guide
- Veed (Kling prompting guide all models): https://www.veed.io/learn/kling-ai-prompting-guide
- Atlabs (Kling 3.0 guide): https://www.atlabs.ai/blog/kling-3-0-prompting-guide-master-ai-video-generation

**Google Veo / Flow**
- Google DeepMind 公式 (Veo prompt guide): https://deepmind.google/models/veo/prompt-guide/
- Invideo (Veo 3.1 prompting guide): https://invideo.io/blog/google-veo-prompt-guide/
- Google Cloud Blog (ultimate Veo 3.1 guide): https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1

**Runway**
- Runway 公式 (Gen-4 Video Prompting Guide): https://help.runwayml.com/hc/en-us/articles/39789879462419-Gen-4-Video-Prompting-Guide
- QuestStudio (Runway prompts templates): https://queststudio.io/blog/runway-prompts

**Pika**
- WaveSpeed (Pika V2.2 Pikaframes): https://wavespeed.ai/blog/posts/introducing-pika-v2-2-pikaframes-on-wavespeedai/
- CrePal (Pika 2.5 dynamic camera prompts): https://crepal.ai/blog/aivideo/pika-2-5-tutorial-master-dynamic-camera-prompts-2025/

**ループ/アンビエント背景（Web短尺の核）**
- Veo3AI.io (seamless looping video guide 2026): https://www.veo3ai.io/blog/veo-3-seamless-looping-video-guide-2026
- FluxNote (how to make seamless loop video AI): https://fluxnote.io/guides/how-to-make-seamless-loop-video-ai
- MyUP (AI looping animation workflow): https://myup.ai/blog/ai-looping-animation-workflow
- NightCafe (cinemagraph loop generator): https://creator.nightcafe.studio/tools/cinemagraph-loop-animation-generator

**無料枠制約**
- WhichOneIsReal (free AI video limits 2026): https://whichoneisreal.com/compare/best-free-ai-video/
- AI Tool Analysis (Kling complete guide): https://aitoolanalysis.com/kling-ai-complete-guide/
- Evolink (free AI video 2026 what is actually free): https://evolink.ai/blog/free-ai-video-generator-2026-what-is-actually-free
- Veo3AI.io (best free AI video generators 2026): https://www.veo3ai.io/blog/best-free-ai-video-generators-2026

**日本語ソース**
- note ダミーネーター（Kling カメラワークプロンプト一覧）: https://note.com/dummy_nator/n/na0d19c866281
- LOGICALYZE Web Lab（画像・動画プロンプト完全ガイド2026）: https://logicalyze.com/prompt-tech-image-and-video/
- AI経営総合研究所（動画生成AIプロンプト完全ガイド）: https://ai-keiei.shift-ai.co.jp/video-ai-prompt/
- comfystudio（AI動画プロンプトのコツ Wan/Kling）: https://comfystudio.io/blog/ai-video-prompt-guide

---

## 検証済み

- **検証済み: 3ソース以上クロスチェック・出典URL付記・推測と事実の区別** — プロンプト構造（§3=4フォーミュラ収束）・カメラ語彙（§4=letsenhance/Kling/日本語で重複）・ループ作法（§6=veo3ai/一般loop/fluxnote/nightcafe）・支配的レバー（§8=cliptrend/vidu/comfystudio）はいずれも3ソース以上で一致。全所見に【事実】（出典付き）／【解釈】（Risaの仮説）を明示。無料枠数値はソース間矛盾を★で両論併記。
- **検証済み: Web短尺クリップ用途への紐付け（汎用一般論に流れていない）** — [HERO]マークでヒーロー背景・ループ適性を全語彙に付与。§6 をループ/アンビエント背景専章として最厚に構成。§5-2 で「対象外＝方向性アーク・人物一回性アクション」を明示的に除外。§7-2 で5秒無料枠とWeb短尺ループの相性を紐付け。
- **検証済み: 「カメラの動き/被写体アクションが支配的レバー」仮説の裏取り/反証** — §8-1 で複数ソース一致の支持材料（「片方で駆動」「1世代1カメラアクション」「動きは1〜2個」）を提示し、仮説を支持。ただし重要補正＝**足し算せず一方を主役に選ぶ**。§8-2 で反証＝ループ背景では static が最適という逆転を提示し、用途分岐の必要性（F2論点）を導出。
- **未達: 実機での効き確認** — 本フェーズはWeb収集のみ。§6の4点セット・支配的レバー三択・モデル別カメラ句の効き差は実機未検証（§9-3 ★1）。F2で「ループ背景」縦スライス実生成が必須。
- **未達: 無料枠・透かしの当該時点確定値** — §7-2 はソース間で矛盾（変動が激しい領域）。F2着手時に各サービス実確認（plan U-4）。

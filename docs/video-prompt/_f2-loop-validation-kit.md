# _f2-loop-validation-kit — 「ループ背景」レーン 実機検証キット

> F2 spec前段の縦スライス検証フェーズ（担当: Mado / 制作部）。第2弾（写真ツール）で作った `_f2-lighting-validation-kit.md` の型をそのまま動画版に流用したもの。
> **目的**: 動画プロンプト知識ベース（`_research-knowledge-base.md`）はすべてWeb記事ベース＝実機未検証。いきなり spec を書かず、**「アンビエントループ背景」1レーンだけを縦スライスで実機検証**し、"効く型" を確定してから設計判断（F3）に進む。
> **検証の狙い（＝F3判断ゲートの分水嶺）**: 「**無料モデルのプロンプトだけで、Web本番に耐えるシームレスループ背景が安定して作れるか**」。ループの継ぎ目（末尾→先頭のジャンプ）・boiling/flicker・カメラドリフトが、知識ベース §6 の**ループ安定化4点セット**を段階的に足すだけでどこまで消せるかを実機で当てる。
> **このキットの正体**: 黒田さんが無料の動画生成AI（Kling主軸）に貼って比較する「宿題セット」。L0〜L3を出して**動画プレーヤーでループ再生**し、§4の判定軸で「どの段階が効くか」を判定→§6の結果テーブルに書き戻す。それが埋まればF3で「ツール化／記事化／打ち止め」を客観的に判断できる（§7の定量ゲート）。

---

## 0. 検証設計の前提（変更不可・知識ベースと整合）

- **受け渡し型**: ツールはプロンプト生成まで／生成はユーザー。よって本キットも「コピペして各自の無料AIで出す」形。
- **モデル非依存の自然文が本体**。Kling の `Camera circles`・Pika のキーフレーム（Pikaframes）・Google Flow の Scenebuilder・アスペクト比記法は**混ぜない**（知識ベース §7）。それらは各AIのUI/記法・§5の注記へ逃がす。
- **ネガティブ記述は本文に入れない**: 動画はポジティブ優先・Runwayはネガティブ非対応（知識ベース §3-2 / §7）。ネガティブは各AIのUI側（Kling等ネガティブ欄がある系統のみ）で扱う。
- **縦スライスの鉄則**: **シーン・被写体・尺は全段階で完全固定。変えるのは1レバーだけ。** これが崩れると「どのレバーが効いたのか」が切り分けられない。
  - **L0**: シーン＋定常状態モーションを自然文で記述するのみ（カメラ制御・ループ語・露出固定は**入れない**＝純粋対照群）。→ カメラのドリフトやループ末尾の飛びが出やすいはず。
  - **L1**: L0＋**static固定カメラ**（1レバー追加）。
  - **L2**: L1＋**ループ用キーワード**（1レバー追加）。
  - **L3**: L2＋**露出/色/光を一定**（1レバー追加）＝知識ベース §6 のフル4点セット。
- **定常状態モーション（§6の②）は L0 の土台に含む**（＝シーンの中身。全段階固定）。段階で足す3レバーは **①static固定カメラ ③ループ語 ④露出一定** の3つ。これで「4点セットのうち後発3レバーが継ぎ目・ドリフト・明滅にそれぞれ効くか」を切り分ける。

---

## 1. 固定ベースプロンプト（レバー以外＝全段階共通の土台）

各検証題で、L0〜L3を通して**この土台は一字一句変えない**。段階ごとに追記するのは指定の1レバーの語だけ。
土台に含めるのは「シーン記述＋定常状態モーション＋尺感（数秒の短尺背景）」のみ。**カメラ制御語・ループ語・露出固定語は土台に一切入れない**（L0を純粋な対照群にするため）。

| 検証題 | シーン（Webヒーロー背景の想定） | Web用途の想定 | 定常モーション（§5-1 / §6） |
| --- | --- | --- | --- |
| **題A＝抽象・粒子系** | 暗めのグラデーション背景の中を漂う微細な光の粒子 | ミニマルなヒーロー背景（テキスト可読性を殺さない微動） | 粒子がゆっくり漂う（`floating particles`） |
| **題B＝自然現象系** | 穏やかな水面のさざ波＋柔らかな光の反射 | 実写風のヒーロー背景 | 水面がゆっくりさざめく（`rippling water`） |

> 注: どちらも Web ヒーロー背景（`autoplay muted loop playsinline`＋poster で敷く前提）＝無音・微動・ループが要件。定常モーションは「方向性のアーク（始まり・中間・終わり）を持たない反復」を選定（知識ベース §5-2 の除外原則に準拠＝人物一回性アクション・日の出・カメラ押し込みは不採用）。

---

## 2. 検証プロンプト — 題A（抽象・粒子系）

シーン・被写体・尺を固定し、**指定の1レバーだけ**を L0→L3 で段階的に足す。English を主・日本語を可読性用に併記（動画は英語プロンプトの方が精度が高い／知識ベース §7）。コピペで即使用可。固有記法なし。

### 題A / L0 — レバーなし（ベースライン＝AI任せ＝ドリフト/継ぎ目の飛びが出やすい対照群）

**English（主）**

```text
A minimal, abstract background of fine glowing particles slowly drifting through a dark navy-to-black gradient. The particles float gently and continuously, catching soft light. A short ambient background clip of a few seconds, no text, no people.
```

**日本語版（可読性用）**

```text
暗い紺から黒へのグラデーション背景の中を、細かな光の粒子がゆっくりと漂っているミニマルで抽象的な背景。粒子は柔らかな光を受けながら、穏やかに絶え間なく浮遊している。文字も人物も入らない、数秒の環境的な背景クリップ。
```

### 題A / L1 — ＋static固定カメラ

**English（主）**

```text
A minimal, abstract background of fine glowing particles slowly drifting through a dark navy-to-black gradient. The particles float gently and continuously, catching soft light. A short ambient background clip of a few seconds, no text, no people. Static locked-off camera on a tripod, no camera movement, the framing stays identical from start to end.
```

**日本語版（可読性用）**

```text
暗い紺から黒へのグラデーション背景の中を、細かな光の粒子がゆっくりと漂っているミニマルで抽象的な背景。粒子は柔らかな光を受けながら、穏やかに絶え間なく浮遊している。文字も人物も入らない、数秒の環境的な背景クリップ。三脚に固定された静止カメラで、カメラは一切動かず、フレーミングは最初から最後まで同一に保たれる。
```

### 題A / L2 — ＋ループ用キーワード

**English（主）**

```text
A minimal, abstract background of fine glowing particles slowly drifting through a dark navy-to-black gradient. The particles float gently and continuously, catching soft light. A short ambient background clip of a few seconds, no text, no people. Static locked-off camera on a tripod, no camera movement, the framing stays identical from start to end. Seamless loop with no beginning or end, continuous and self-repeating, the last frame flows perfectly back into the first.
```

**日本語版（可読性用）**

```text
暗い紺から黒へのグラデーション背景の中を、細かな光の粒子がゆっくりと漂っているミニマルで抽象的な背景。粒子は柔らかな光を受けながら、穏やかに絶え間なく浮遊している。文字も人物も入らない、数秒の環境的な背景クリップ。三脚に固定された静止カメラで、カメラは一切動かず、フレーミングは最初から最後まで同一に保たれる。始まりも終わりもないシームレスループで、連続して自己反復し、最後のフレームが完璧に最初のフレームへ戻る。
```

### 題A / L3 — ＋露出/色/光を一定（知識ベース §6 のフル4点セット）

**English（主）**

```text
A minimal, abstract background of fine glowing particles slowly drifting through a dark navy-to-black gradient. The particles float gently and continuously, catching soft light. A short ambient background clip of a few seconds, no text, no people. Static locked-off camera on a tripod, no camera movement, the framing stays identical from start to end. Seamless loop with no beginning or end, continuous and self-repeating, the last frame flows perfectly back into the first. Constant lighting, exposure, and color throughout, no flicker or brightness changes.
```

**日本語版（可読性用）**

```text
暗い紺から黒へのグラデーション背景の中を、細かな光の粒子がゆっくりと漂っているミニマルで抽象的な背景。粒子は柔らかな光を受けながら、穏やかに絶え間なく浮遊している。文字も人物も入らない、数秒の環境的な背景クリップ。三脚に固定された静止カメラで、カメラは一切動かず、フレーミングは最初から最後まで同一に保たれる。始まりも終わりもないシームレスループで、連続して自己反復し、最後のフレームが完璧に最初のフレームへ戻る。通して一定のライティング・露出・色で、明滅や明るさの変化がない。
```

---

## 3. 検証プロンプト — 題B（自然現象系）

題Aと同様、シーン・被写体・尺を固定し、**指定の1レバーだけ**を L0→L3 で段階追加。

### 題B / L0 — レバーなし（ベースライン＝AI任せ＝ドリフト/継ぎ目の飛びが出やすい対照群）

**English（主）**

```text
A calm water surface with gentle ripples slowly spreading across it, soft daylight reflecting on the water. A photorealistic, tranquil ambient background clip of a few seconds, no text, no people.
```

**日本語版（可読性用）**

```text
穏やかな水面に、ゆっくりと広がる柔らかなさざ波。柔らかな自然光が水面に反射している。実写風で静謐な、数秒の環境的な背景クリップ。文字も人物も入らない。
```

### 題B / L1 — ＋static固定カメラ

**English（主）**

```text
A calm water surface with gentle ripples slowly spreading across it, soft daylight reflecting on the water. A photorealistic, tranquil ambient background clip of a few seconds, no text, no people. Static locked-off camera on a tripod, no camera movement, the framing stays identical from start to end.
```

**日本語版（可読性用）**

```text
穏やかな水面に、ゆっくりと広がる柔らかなさざ波。柔らかな自然光が水面に反射している。実写風で静謐な、数秒の環境的な背景クリップ。文字も人物も入らない。三脚に固定された静止カメラで、カメラは一切動かず、フレーミングは最初から最後まで同一に保たれる。
```

### 題B / L2 — ＋ループ用キーワード

**English（主）**

```text
A calm water surface with gentle ripples slowly spreading across it, soft daylight reflecting on the water. A photorealistic, tranquil ambient background clip of a few seconds, no text, no people. Static locked-off camera on a tripod, no camera movement, the framing stays identical from start to end. Seamless loop with no beginning or end, continuous and self-repeating, the last frame flows perfectly back into the first.
```

**日本語版（可読性用）**

```text
穏やかな水面に、ゆっくりと広がる柔らかなさざ波。柔らかな自然光が水面に反射している。実写風で静謐な、数秒の環境的な背景クリップ。文字も人物も入らない。三脚に固定された静止カメラで、カメラは一切動かず、フレーミングは最初から最後まで同一に保たれる。始まりも終わりもないシームレスループで、連続して自己反復し、最後のフレームが完璧に最初のフレームへ戻る。
```

### 題B / L3 — ＋露出/色/光を一定（知識ベース §6 のフル4点セット）

**English（主）**

```text
A calm water surface with gentle ripples slowly spreading across it, soft daylight reflecting on the water. A photorealistic, tranquil ambient background clip of a few seconds, no text, no people. Static locked-off camera on a tripod, no camera movement, the framing stays identical from start to end. Seamless loop with no beginning or end, continuous and self-repeating, the last frame flows perfectly back into the first. Constant lighting, exposure, and color throughout, no flicker or brightness changes.
```

**日本語版（可読性用）**

```text
穏やかな水面に、ゆっくりと広がる柔らかなさざ波。柔らかな自然光が水面に反射している。実写風で静謐な、数秒の環境的な背景クリップ。文字も人物も入らない。三脚に固定された静止カメラで、カメラは一切動かず、フレーミングは最初から最後まで同一に保たれる。始まりも終わりもないシームレスループで、連続して自己反復し、最後のフレームが完璧に最初のフレームへ戻る。通して一定のライティング・露出・色で、明滅や明るさの変化がない。
```

---

## 4. 判定軸（黒田さんが各段階を「効いた/効かない」で見る観点）

各段階の出力クリップを、以下のチェックリストで見る。**目的はループ背景として"Web本番に耐えるか"を具体的に見ること**。各項目を「はい/いいえ/どちらとも」で判定。

| # | チェック項目 | 見るポイント | 重要度 |
| -- | --- | --- | --- |
| C1 | **ループの継ぎ目が消えているか** | 末尾→先頭を繰り返し再生して、飛び・ハードカット・"パチッ"とした切れ目が無いか。**ここが最重要**（Web背景は延々ループ再生される） | ★最重要 |
| C2 | **カメラが固定されているか** | 背景全体が少しずつ流れる・ズレる（ドリフト）・手ぶれが無いか。固定カメラのはずが動いていないか | ★高 |
| C3 | **boiling/flicker/モーフ等アーティファクトが無いか** | 面がグツグツ沸き立つ（boiling）・チラつき（flicker）・輪郭が溶けて変形（モーフ）していないか | ★高 |
| C4 | **露出・色が一定か** | 再生中に明るさが明滅したり、色味が徐々に変化していないか | 中 |
| C5 | **Webヒーロー背景として使えるか** | この上に見出しテキストを載せて、動きが強すぎず可読性を殺さない"微動"に収まっているか。うるさくないか | ★高 |
| C6 | **対Coverr相対優位を感じるか** | 無料ストック（Coverr/Pexels）で拾える汎用ループでなく、"わざわざAIで作る"価値（独自性・ブランド適合）を感じるか | 判断用 |

### 段階間の比較メモ（自由記述・どの段階で継ぎ目/ドリフト/明滅が消えたか）

| 検証題 | L0（レバーなし） | L1（＋固定カメラ） | L2（＋ループ語） | L3（＋露出一定＝フル4点） |
| --- | --- | --- | --- | --- |
| 題A（抽象・粒子） | | | | |
| 題B（自然・水面） | | | | |

> 記入例: 各セルに C1〜C6 で気づいた点を短くメモ（例:「L0＝カメラがドリフト＋末尾で飛ぶ／L1＝ドリフト消えたが継ぎ目残る／L2＝継ぎ目かなり改善／L3＝明滅も消えWeb投入可」等）。**特に「どのレバーで継ぎ目(C1)が消えたか」を明確に**。

---

## 5. 実施手順（黒田さん向け・無料枠で）

> ⚠️ 無料枠・透かし・尺・解像度は**変動が激しい**（知識ベース §7-2・F1 §3-3 はソース間で矛盾＝両論併記）。**着手時に各サービスで必ず再確認**（plan U-4）。以下は 2026-07 時点の想定値。

1. **主軸＝Kling無料枠**（想定: 5秒・720p・66クレジット/日≒6本・透かしは要確認）を選ぶ。無料枠内で完結する。
2. **題Aから開始**。L0→L1→L2→L3 の順で、**4つを同じ条件**（できれば**同一シード**・同一アスペクト比）で生成する。シード固定機能があれば必ず固定（レバー以外のブレを抑えて比較精度を上げるため）。
3. 出てきた4本を**動画プレーヤーでループ再生**し、§4の判定軸（C1〜C6）で見比べる。
   - **ループの継ぎ目(C1)の見方**: 出力を**プレーヤーでループ再生**して末尾→先頭の飛びを見る（または**末尾フレームと先頭フレームを一時停止で並べて一致を目視**）。Kling無料は5秒クリップなので、5秒ループが延々再生されても違和感が無いかを見る。
4. **題Bでも同じことを繰り返す**。
5. 余裕があれば**副軸＝Google Flow（無料Veo）**でも同じ L0〜L3 を出し、「モデルが違っても同じレバーが効くか」を見る（モデル差の確認）。
6. 気づいたことを §6 の結果テーブルに書き戻す。

### モデル差・記法の注意（知識ベース §7）

- **このキットのプロンプトはモデル非依存の自然文**です。Kling の `Camera circles`、Pika の Pikaframes、Flow の Scenebuilder のような**固有記法は含めていません**。そのまま貼ってください。
- **アスペクト比・ネガティブ**は、**お使いのAIのUI/記法**で指定してください（プロンプト文には書いていません）。比率は全段階で揃えること。ネガティブ欄があるのは実質 Kling 系のみ（動画はポジティブ優先＝知識ベース §3-2）。
- **英語プロンプト（主）を推奨**。日本語版は可読性確認用です。動画は英語の方が精度が高い（複数ソース一致／知識ベース §7）。

---

## 6. 結果記入欄（ここが埋まればF3判断ゲートを回せる）

検証後、黒田さんが書き戻す欄。**この表が埋まれば、§7の定量ゲートに照らして「ツール化／記事化／打ち止め」を客観的に判断できる。**

### 6-A. どの段階が効いたか（題ごと・使ったモデル）

| 検証題 | 使ったモデル | 継ぎ目(C1)が消えた段階 | 最もWeb投入に近い段階 | 一言所感 |
| --- | --- | --- | --- | --- |
| 題A（抽象・粒子） | | | | |
| 題B（自然・水面） | | | | |
| （任意）副軸で題A | | | | |
| （任意）副軸で題B | | | | |

### 6-B. 効いた指定 / 効かなかった指定 / 意外に効いた語

| 区分 | 具体的な語・指定 | 所見 |
| --- | --- | --- |
| **効いた指定**（採用候補） | | |
| **効かなかった指定**（外す候補） | | |
| **意外に効いた語**（追加候補） | | |

### 6-C. spec・F3への申し送り（黒田さん→Mado）

- **ループ背景の効く型（実機確定）**:
  - static固定カメラ（L1）は効いたか＝ドリフトは消えたか:
  - ループ語（L2）は継ぎ目に効いたか:
  - 露出一定（L3）は明滅に効いたか＝4点フルは要るか:
- **題差（抽象 vs 自然現象）**: どちらがループ安定させやすかったか / Web背景として使えたか:
- **対Coverr判断**: "わざわざAIで作る"価値を感じたか（＝ツール/記事の存在意義が立つか）:
- **無料枠の実務ブロッカー**: 透かし・商用可否・尺・解像度は本番投入に耐えたか（着手時再確認の結果）:
- **F3判断（下記§7ゲートに照らして）**: ツール化 / 記事化 / 打ち止め のどれに傾いたか＋理由:
- **その他気づき / 机上リサーチとの食い違い**:

> この §6-C が埋まれば、F3 で「無料プロンプトのみでWeb耐ループが安定して作れるか」に決着がつき、ツール化／記事化／打ち止めを客観判断できる。

---

## 7. 判断ゲート定量基準（U-2）ドラフト

> F3で合否を客観判定するための定量文言のたたき台。**代表が実機後に最終確定する前提の「ドラフト」**（実機の手応えで閾値・試行回数・題の扱いは調整され得る）。

### 7-1. 合否ライン（ドラフト）

> **Kling（主軸）無料枠・プロンプトのみで、§6 の4点セット（L3）プロンプトが、題A/題B のいずれか1題で、独立3試行中2回以上、"Webヒーロー背景として、継ぎ目・カメラブレ・目立つアーティファクトなくループ視聴に耐える"5秒クリップを生成できる。**

- 「ループ視聴に耐える」＝§4 の C1（継ぎ目）・C2（カメラ固定）・C3（アーティファクト）・C5（微動でテキスト可読性を殺さない）が「はい」であること。
- 「独立3試行」＝同一プロンプトで生成を3回回す（シードを変える or 生成ガチャ）。うち2回以上が上記を満たせば「安定して作れる」とみなす。
- 副軸（Google Flow）で同様に通れば確度が上がる（任意・加点扱い）。

### 7-2. 合否後の分岐（F1 §4 / plan A8 と整合）

| ゲート結果 | 追加条件 | F3の分岐 |
| --- | --- | --- |
| **クリア** | かつ構造が単純に定型化できる（4点セットを型としてUI化しやすい） | → **ツール候補** |
| **クリア** | だが判断が重い（モデル選定・透かし/商用・Web最適化・Coverrとの使い分けが絡む） | → **記事**（"AIでWebヒーロー背景を作る前に知るべき現実"型） |
| **クリアできない** | 無料プロンプトのみでは安定ループが出ない | → **限界を正直に書く記事** or **打ち止め** |

> 注: F1 の初期所感は「ツール化より記事化寄り・打ち止めも十分あり得る」（価値の重心が"知識・判断"にあり、無料枠の透かし・商用・ループ品質の三重苦があるため）。本キットのループ品質検証がその分水嶺。**ゲートは中立に設計し、実機結果で決める。**

---

## 検証済み

- **検証済み: 縦スライスが成立（L0〜L3でシーン・尺・被写体固定、変えるのは1レバーずつ、L0が純粋対照群）** — §1 の固定ベース（シーン記述＋定常状態モーション＋尺感）を題A/題BそれぞれL0〜L3で一字一句共通にし、追記するのは指定の1レバーのみ（L1=static固定カメラ／L2=ループ語／L3=露出一定）。定常モーション（§6の②）は土台に含め全段階固定、カメラ制御・ループ語・露出固定語は土台に一切入れず L0 を純粋対照群にした。
- **検証済み: 題A/題B × L0〜L3＝計8プロンプトが日英両方・コピペ即使用可・固有記法なし** — §2/§3 に English（主）・日本語版（可読性用）を別々の ```text コードブロックで提示。Kling `Camera circles`・Pika Pikaframes・Flow Scenebuilder・アスペクト比記法・ネガティブは全プロンプトから排除し、§5 注記／各AIのUIへ逃がした（知識ベース §7 と整合）。
- **検証済み: 判定軸に「ループの継ぎ目」を最重要として含み、無料枠(Kling5秒)の実務手順とゲート定量基準ドラフト(U-2)がある** — §4 C1（ループの継ぎ目）を★最重要に据え、C2カメラ固定・C3 boiling/flicker・C4露出一定・C5 Web可読性・C6対Coverrを網羅。§5 に Kling無料5秒＝主軸／Flow副軸の実施手順＋「プレーヤーでループ再生 or 末尾↔先頭フレーム目視」の継ぎ目判定法を明記。§7 に U-2 定量ゲートドラフト（L3・いずれか1題・独立3試行中2回以上）＋合否後の3分岐（ツール/記事/打ち止め）を提示し「代表が実機後に最終確定するドラフト」と明記。

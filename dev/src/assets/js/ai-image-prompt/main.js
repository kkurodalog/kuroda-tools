// =====================================================================
// AI画像プロンプト・ビルダー — UI コントローラ（spec §6 / 二層構造＝コア5問＋深掘り4段）
//   ・コアステップ（前へ/次へ）: ①タイプ → ②被写体 → ③雰囲気 → ④光 → ⑥構図(位置)
//     → 「ここまでで完成」区切り（§6-1）。ここでコピー可能＝v1必達ライン。
//   ・深掘り4段（⑤質感・⑦不完全さ・⑧ネガティブ・⑨アスペクト比）は「さらに詳しく詰める」
//     オプトイン時のみステップ列に挿入する（§2-2 / §3-2 / §7-1 の任意オプトイン・ゲート）。
//   ・ライブプレビュー: state 変更ごとに buildPrompt / buildNegative を呼び直す（§4-3）。
//   ・日英トグル（初期=英語 §6-2）＋ 受け渡しコピー（メイン=表示言語 / ネガティブ独立 §6-3）。
//   ・質問の選択肢は辞書（dictionary.js）から生成する＝辞書が単一ソース。
//   ・UI 側の setTimeout はコピー成功表示のみ（プロンプト構築ロジックには非決定要素なし）。
// =====================================================================

import {
  TYPE_OPTIONS,
  USAGE_OPTIONS,
  SUBJECT_OPTIONS,
  MOOD_OPTIONS,
  TONE_OPTIONS,
  LIGHT_DIRECTION_OPTIONS,
  LIGHT_SOFTNESS_OPTIONS,
  LIGHT_TIME_OPTIONS,
  LIGHT_TIME_NOTE,
  COMP_POSITION_OPTIONS,
  TEXTURE_OPTIONS,
  IMPERFECTION_OPTIONS,
  PERSON_PORES_NOTE,
  NEGATIVE_OPTIONS,
  NEGATIVE_NOTE,
  ASPECT_OPTIONS,
  getAspectValue,
  buildReferenceAiNote,
} from "./dictionary.js";
import { buildPrompt, buildNegative, createInitialState, resolveState } from "./build-prompt.js";

const NONE_VALUE = "__none__"; // 「指定しない」用の内部値（optionKey と衝突しない）

const root = document.querySelector("[data-aip-root]");

if (root) {
  init(root);
}

function init(rootEl) {
  const formEl = rootEl.querySelector("[data-aip-form]");
  const stepperEl = rootEl.querySelector("[data-aip-stepper]");
  const progressEl = rootEl.querySelector("[data-aip-progress]");
  const prevBtn = rootEl.querySelector("[data-aip-prev]");
  const nextBtn = rootEl.querySelector("[data-aip-next]");
  const promptEl = rootEl.querySelector("[data-aip-prompt]");
  const negativeEl = rootEl.querySelector("[data-aip-negative]");
  const aspectNoteEl = rootEl.querySelector("[data-aip-aspect-note]");
  const aspectCalloutEl = rootEl.querySelector("[data-aip-aspect-callout]");
  const aspectValueEl = rootEl.querySelector("[data-aip-aspect-value]");
  // 参考AI注記は Q4 でリード文下（p-tool-head 内＝root 外）へ移設したため document から引く。
  const aiNoteEl = document.querySelector("[data-aip-ai-note]");
  const copyStatusEl = rootEl.querySelector("[data-aip-copy-status]");
  const langButtons = Array.from(rootEl.querySelectorAll("[data-aip-lang]"));
  const copyButtons = Array.from(rootEl.querySelectorAll("[data-aip-copy]"));

  // answerState（決定論の入力）と表示言語（初期=英語 §6-2）
  let state = createInitialState();
  let lang = "en";
  let stepIndex = 0;
  let renderedStepIndex = -1; // ステッパーに反映済みのステップ（波及アニメの起点算出用 / -1=初回）
  let deepDiveEnabled = false; // 「さらに詳しく詰める」オプトインで深掘り4段を挿入（§7-1 ゲート）

  // ---- ステップ定義（コア5問 ＋ 深掘り4段 ＋ 完成区切り） ----
  //   stepLabel = ステッパー（横向き進捗ナビ）の短縮ラベル。label = 進捗テキスト用の説明。
  //   深掘り4段（⑤⑦⑧⑨）は deepDiveEnabled 時のみ done の手前へ挿入する（完成 step は常に末尾）。
  const coreSteps = [
    { id: "type", label: "画像のタイプ", stepLabel: "タイプ", render: renderTypeStep },
    { id: "subject", label: "被写体・主題", stepLabel: "被写体", render: renderSubjectStep },
    { id: "mood", label: "雰囲気・トーン", stepLabel: "雰囲気", render: renderMoodStep },
    { id: "light", label: "光（ライティング）", stepLabel: "光", render: renderLightStep },
    { id: "composition", label: "構図（被写体の位置）", stepLabel: "構図", render: renderCompositionStep },
  ];
  const deepSteps = [
    { id: "texture", label: "質感・素材感", stepLabel: "質感", render: renderTextureStep },
    { id: "imperfection", label: "不完全さ・リアリティ", stepLabel: "リアリティ", render: renderImperfectionStep },
    { id: "negative", label: "避けたい要素（ネガティブ）", stepLabel: "ネガティブ", render: renderNegativeStep },
    { id: "aspect", label: "アスペクト比", stepLabel: "比率", render: renderAspectStep },
  ];
  const doneStep = { id: "done", label: "ここまでで完成", stepLabel: "完成", render: renderDoneStep };

  // 現在有効なステップ列（オプトイン時は深掘り4段を done の手前へ挿入）。
  function buildStepList() {
    return deepDiveEnabled ? [...coreSteps, ...deepSteps, doneStep] : [...coreSteps, doneStep];
  }
  let steps = buildStepList();

  // done を除いた質問ステップ数（進捗表示・「完成へ」ラベル判定に使う。深掘り挿入で伸びる）。
  function questionCount() {
    return steps.length - 1;
  }

  // 「さらに詳しく詰める」オプトイン: 深掘り4段を挿入し、先頭（質感）へ進む（§7-1）。
  function enableDeepDive() {
    if (deepDiveEnabled) return;
    deepDiveEnabled = true;
    steps = buildStepList();
    buildStepper(); // 深掘りぶんの丸・鎖を追加（ステッパー拡張）
    stepIndex = coreSteps.length; // 深掘り先頭＝質感ステップ
    renderStep();
  }

  // テキスト自由入力用のデバウンス（A11y: 1打鍵ごとに aria-live が全文読み上げする冗長を抑える）。
  //   選択操作（ラジオ/チェック）は即時 update() のまま。デバウンスは発火タイミングのみで
  //   state は input 時に即更新済み＝決定論・コピー内容は不変（常に最新 state 基準）。
  let textUpdateTimer = 0;
  function debouncedUpdate() {
    window.clearTimeout(textUpdateTimer);
    textUpdateTimer = window.setTimeout(update, 250);
  }

  // =====================================================
  // 小さな DOM ヘルパー
  // =====================================================
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /**
   * ラジオ選択肢グループを生成する。
   * @param {object} config
   *   name: input name / legend: 見出し / options: [{key, labelJa}] /
   *   selected: 選択中 key（null 可）/ noneLabel: 「指定しない」を先頭に出す場合の文言 /
   *   note: 欄直下の注記 / onChange: (value|null) => void（NONE_VALUE は null で返す）
   */
  function radioGroup(config) {
    const fieldset = el("fieldset", "c-aip-fieldset");
    fieldset.appendChild(el("legend", "c-aip-fieldset__legend", config.legend));

    const list = el("div", "c-aip-choices");
    const options = [];
    if (config.noneLabel) options.push({ key: NONE_VALUE, labelJa: config.noneLabel });
    options.push(...config.options);

    options.forEach(option => {
      const label = el("label", "c-aip-choice");
      const input = document.createElement("input");
      input.type = "radio";
      input.className = "u-visually-hidden";
      input.name = config.name;
      input.value = option.key;
      input.checked = config.selected === option.key || (option.key === NONE_VALUE && (config.selected === null || config.selected === undefined));
      input.addEventListener("change", () => {
        config.onChange(option.key === NONE_VALUE ? null : option.key);
        update();
      });
      const pill = el("span", "c-aip-choice__pill", option.labelJa);
      label.appendChild(input);
      label.appendChild(pill);
      list.appendChild(label);
    });

    fieldset.appendChild(list);
    if (config.note) fieldset.appendChild(el("p", "c-aip-fieldset__note", config.note));
    return fieldset;
  }

  /**
   * 複数選択（チェックボックス）グループを生成する（深掘り⑤⑦⑧で使用）。
   * @param {object} config
   *   name: input name / legend: 見出し / options: [{key, labelJa}] /
   *   selectedKeys: 選択中 key 配列 / note: 欄直下の注記 / onToggle: (key, checked) => void
   *   ピル外観はラジオと共通（.c-aip-choice / input:checked + pill）。
   */
  function checkboxGroup(config) {
    const fieldset = el("fieldset", "c-aip-fieldset");
    fieldset.appendChild(el("legend", "c-aip-fieldset__legend", config.legend));

    const list = el("div", "c-aip-choices");
    config.options.forEach(option => {
      const label = el("label", "c-aip-choice");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.className = "u-visually-hidden";
      input.name = config.name;
      input.value = option.key;
      input.checked = config.selectedKeys.includes(option.key);
      input.addEventListener("change", () => {
        config.onToggle(option.key, input.checked);
        update();
      });
      const pill = el("span", "c-aip-choice__pill", option.labelJa);
      label.appendChild(input);
      label.appendChild(pill);
      list.appendChild(label);
    });

    fieldset.appendChild(list);
    if (config.note) fieldset.appendChild(el("p", "c-aip-fieldset__note", config.note));
    return fieldset;
  }

  // =====================================================
  // 各ステップの描画（表示時に state から最新の選択・既定を反映）
  // =====================================================
  function renderTypeStep() {
    const wrap = el("div", "c-aip-step");
    wrap.appendChild(
      radioGroup({
        name: "aip-type",
        legend: "どんな画像を作りますか？",
        options: TYPE_OPTIONS,
        selected: state.type,
        onChange: value => {
          state.type = value || "type_photo";
        },
      }),
    );
    wrap.appendChild(
      radioGroup({
        name: "aip-usage",
        legend: "Webでの用途（任意）",
        options: USAGE_OPTIONS,
        selected: state.usage,
        noneLabel: "指定しない",
        note: "用途はプロンプト本文には入れず、アスペクト比のおすすめ値（プレビュー下の注記）に使います。",
        onChange: value => {
          state.usage = value;
        },
      }),
    );
    return wrap;
  }

  function renderSubjectStep() {
    const wrap = el("div", "c-aip-step");
    wrap.appendChild(
      radioGroup({
        name: "aip-subject",
        legend: "何を写しますか？",
        options: SUBJECT_OPTIONS.map(option => ({ key: option.subjectType, labelJa: option.labelJa })),
        selected: state.subjectType,
        note: "被写体のタイプによって、以降の質問の既定値（光・質感の効かせ方）が変わります。",
        onChange: value => {
          state.subjectType = value;
        },
      }),
    );

    const field = el("div", "c-aip-fieldwrap");
    const fieldId = "aip-subject-text";
    const label = el("label", "c-aip-fieldwrap__label", "具体的に描きたい内容（自由入力）");
    label.setAttribute("for", fieldId);
    const textarea = document.createElement("textarea");
    textarea.className = "c-aip-field";
    textarea.id = fieldId;
    textarea.rows = 2;
    textarea.placeholder = "例: 30代の男性フリーランサーがノートPCの前で自然な表情";
    textarea.value = state.subjectText;
    textarea.addEventListener("input", () => {
      state.subjectText = textarea.value; // state は即更新（コピーは常に最新）
      debouncedUpdate(); // プレビュー再描画＋live 通知は入力が一段落してから
    });
    field.appendChild(label);
    field.appendChild(textarea);
    field.appendChild(el("p", "c-aip-fieldwrap__note", "入力した文はそのままプロンプトに差し込みます（英語版にも翻訳せずそのまま入ります）。"));
    // Q3: 英語出力の精度向上ガイド（翻訳機能は入れない＝据え置き / 控えめな1行）
    field.appendChild(el("p", "c-aip-fieldwrap__note", "英語出力にしたい場合は、具体物の描写も英語で入力すると精度が上がります。"));
    wrap.appendChild(field);
    return wrap;
  }

  function renderMoodStep() {
    const wrap = el("div", "c-aip-step");
    wrap.appendChild(
      radioGroup({
        name: "aip-mood",
        legend: "与えたい印象",
        options: MOOD_OPTIONS,
        selected: state.mood,
        onChange: value => {
          state.mood = value || "mood_natural";
        },
      }),
    );
    wrap.appendChild(
      radioGroup({
        name: "aip-tone",
        legend: "色味",
        options: TONE_OPTIONS,
        selected: state.tone,
        onChange: value => {
          state.tone = value || "tone_muted";
        },
      }),
    );
    return wrap;
  }

  function renderLightStep() {
    const wrap = el("div", "c-aip-step");
    wrap.appendChild(
      radioGroup({
        name: "aip-light-direction",
        legend: "光の方向",
        options: LIGHT_DIRECTION_OPTIONS,
        selected: state.lightDirection,
        onChange: value => {
          state.lightDirection = value || "light_left";
        },
      }),
    );
    // 影の硬軟: 表示は既定解決済みの値（person は柔らかい影が既定オン §2-3）。
    // 明示的に「指定しない」を選んだ場合は "none" を保持して既定と区別する。
    wrap.appendChild(
      radioGroup({
        name: "aip-light-softness",
        legend: "影の柔らかさ",
        options: LIGHT_SOFTNESS_OPTIONS,
        selected: resolveState(state).lightSoftness,
        noneLabel: "指定しない",
        onChange: value => {
          state.lightSoftness = value === null ? "none" : value;
        },
      }),
    );
    wrap.appendChild(
      radioGroup({
        name: "aip-light-time",
        legend: "時間帯・天候（任意）",
        options: LIGHT_TIME_OPTIONS,
        selected: state.lightTime,
        noneLabel: "指定しない",
        note: LIGHT_TIME_NOTE,
        onChange: value => {
          state.lightTime = value;
        },
      }),
    );
    return wrap;
  }

  function renderCompositionStep() {
    const wrap = el("div", "c-aip-step");
    wrap.appendChild(
      radioGroup({
        name: "aip-comp-position",
        legend: "被写体の位置",
        options: COMP_POSITION_OPTIONS,
        selected: state.compPosition,
        note: "中央固定になりがちなAI画像の構図を、三分割・オフセンター指定で崩します。",
        onChange: value => {
          state.compPosition = value || "comp_left";
        },
      }),
    );
    return wrap;
  }

  // ⑤ 質感・素材感（深掘り・複数選択 / 物・空間で効く §3-A ⑤）
  //   写真以外のタイプでは写真前提の質感（film grain 等）を出さない＝素材ディテールのみ表示。
  function renderTextureStep() {
    const wrap = el("div", "c-aip-step");
    const isPhoto = state.type === "type_photo";
    const options = TEXTURE_OPTIONS.filter(option => isPhoto || !option.photoOnly);
    wrap.appendChild(
      checkboxGroup({
        name: "aip-texture",
        legend: "質感・素材感（複数選択可）",
        options,
        selectedKeys: resolveState(state).texture,
        note: isPhoto
          ? "物・空間では自然な粒状感が効きます（既定オン）。人物の肌質感は次の「不完全さ」で調整します。"
          : "写真以外のタイプでは、フィルムの粒状感など写真前提の質感は出しません（素材のディテールのみ指定できます）。",
        onToggle: (key, checked) => {
          const current = state.texture === null ? resolveState(state).texture.slice() : state.texture.slice();
          state.texture = checked ? [...current.filter(k => k !== key), key] : current.filter(k => k !== key);
        },
      }),
    );
    return wrap;
  }

  // ⑦ 不完全さ・リアリティ（深掘り・複数選択 / 人物で専用項目が増える §3-A ⑦）
  //   過剰美化語（perfect skin 等）は入れない＝ネガティブ側（⑧）に回す設計。
  function renderImperfectionStep() {
    const wrap = el("div", "c-aip-step");
    const isPerson = state.subjectType === "person";
    const options = IMPERFECTION_OPTIONS.filter(option => !option.subject || option.subject.includes(state.subjectType));
    wrap.appendChild(
      checkboxGroup({
        name: "aip-imperfection",
        legend: "不完全さ・リアリティ（複数選択可）",
        options,
        selectedKeys: resolveState(state).imperfection,
        // 人物時は person_pores の注記（高品質AIは素で十分・気になる時だけ §7-2）を欄に出す。
        note: isPerson ? PERSON_PORES_NOTE : "スナップ風・生活感を足すと、作り込みすぎない自然さに近づきます。",
        onToggle: (key, checked) => {
          const current = state.imperfection.slice();
          state.imperfection = checked ? [...current.filter(k => k !== key), key] : current.filter(k => k !== key);
        },
      }),
    );
    // 人物: 年齢感の自由入力（「年齢感を明示」選択時に person_age へ差し込む §3-A ⑦）
    if (isPerson) {
      const field = el("div", "c-aip-fieldwrap");
      const fieldId = "aip-person-age";
      const label = el("label", "c-aip-fieldwrap__label", "年齢の目安（任意・「年齢感を明示」選択時に反映）");
      label.setAttribute("for", fieldId);
      const input = document.createElement("input");
      input.type = "text";
      input.className = "c-aip-field";
      input.id = fieldId;
      input.placeholder = "例: 30代半ば";
      input.value = state.personAge;
      input.addEventListener("input", () => {
        state.personAge = input.value; // state は即更新（コピーは常に最新）
        debouncedUpdate();
      });
      field.appendChild(label);
      field.appendChild(input);
      field.appendChild(el("p", "c-aip-fieldwrap__note", "入力した内容はそのままプロンプトに差し込みます（英語版にも翻訳せずそのまま入ります）。"));
      wrap.appendChild(field);
    }
    return wrap;
  }

  // ⑧ 避けたい要素＝ネガティブ（深掘り・複数選択 / 別欄・英語 §3-A ⑧・§5）
  //   人物時は解剖系（neg_face）が表示に増える。ラベルは日本語・出力は英語（negativeEn）。
  function renderNegativeStep() {
    const wrap = el("div", "c-aip-step");
    const options = NEGATIVE_OPTIONS.filter(option => !option.subject || option.subject.includes(state.subjectType)).map(option => ({
      key: option.key,
      labelJa: option.labelJa,
    }));
    wrap.appendChild(
      checkboxGroup({
        name: "aip-negative",
        legend: "避けたい要素（ネガティブ・複数選択可）",
        options,
        selectedKeys: resolveState(state).negative,
        note: NEGATIVE_NOTE, // 対応AIのみ有効・MJ/SD の貼り方（§5・§7-2）
        onToggle: (key, checked) => {
          const current = state.negative === null ? resolveState(state).negative.slice() : state.negative.slice();
          state.negative = checked ? [...current.filter(k => k !== key), key] : current.filter(k => k !== key);
        },
      }),
    );
    return wrap;
  }

  // ⑨ アスペクト比（深掘り・単一選択 / 本文に入れず注記で値だけ出す §3-A ⑨・§8）
  function renderAspectStep() {
    const wrap = el("div", "c-aip-step");
    wrap.appendChild(
      radioGroup({
        name: "aip-aspect",
        legend: "アスペクト比",
        options: ASPECT_OPTIONS,
        selected: resolveState(state).aspect,
        note: "比率はプロンプト本文には入れません。プレビュー下の注記に値だけ出すので、お使いのAIの記法で指定してください。",
        onChange: value => {
          state.aspect = value;
        },
      }),
    );
    return wrap;
  }

  function renderDoneStep() {
    const wrap = el("div", "c-aip-step c-aip-done");
    if (!deepDiveEnabled) {
      // コア5問のみ完成（§ 修正3 コアのみ文言）
      wrap.appendChild(el("p", "c-aip-done__title", "基本の5項目でプロンプトが完成しました"));
      wrap.appendChild(
        el("p", "c-aip-done__lead", "プレビューからコピーして、お使いの画像生成AIに貼ってください。生成はお使いのAI側で行う受け渡し型です。"),
      );
      wrap.appendChild(el("p", "c-aip-done__note", "さらに質感・不完全さ・ネガティブ・アスペクト比を任意で詰められます（必須ではありません）。"));
      const actions = el("div", "c-aip-done__actions");
      const optInBtn = el("button", "c-aip-btn c-aip-btn--primary", "さらに詳しく詰める（任意）");
      optInBtn.type = "button";
      optInBtn.addEventListener("click", enableDeepDive);
      actions.appendChild(optInBtn);
      wrap.appendChild(actions);
    } else {
      // 深掘りまで反映して仕上げ（§ 修正3 深掘り適用文言 / 過剰約束なし＝「仕上げる」で統一）
      wrap.appendChild(el("p", "c-aip-done__title", "詳細設定まで反映してプロンプトを仕上げました"));
      wrap.appendChild(
        el(
          "p",
          "c-aip-done__lead",
          "質感・不完全さ・ネガティブ・アスペクト比まで織り込みました。プレビューからコピーして、お使いの画像生成AIに貼ってください。",
        ),
      );
      wrap.appendChild(el("p", "c-aip-done__note", "各項目は上のステッパーから戻っていつでも調整できます。"));
    }
    return wrap;
  }

  // =====================================================
  // 横向きステッパー（進捗ナビ / 各ステップは button でジャンプ可）
  // =====================================================
  function buildStepper() {
    const list = el("ol", "c-aip-stepper__list");
    steps.forEach((step, index) => {
      // 各項目 = 接続線（muted 地の track ＋ accent の fill オーバーレイ）＋ 番号丸（button）。
      //   fill を scaleX(0→1)/transform-origin:left で「出発番号→到着番号」へ染めるアニメに使う。
      const item = el("li", "c-aip-stepper__item");
      item.dataset.aipStepItem = String(index);
      if (index > 0) {
        const connector = el("span", "c-aip-stepper__connector");
        connector.setAttribute("aria-hidden", "true");
        connector.appendChild(el("span", "c-aip-stepper__fill"));
        item.appendChild(connector);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "c-aip-stepper__dot";
      btn.dataset.aipStep = String(index);
      // 番号は視覚表示。ステップ名は SR 向けにアクセシブルネームで補う（番号だけだと文脈不足）。
      btn.appendChild(el("span", "c-aip-stepper__num", String(index + 1)));
      btn.setAttribute("aria-label", `ステップ${index + 1}: ${step.stepLabel}`);
      btn.addEventListener("click", () => goToStep(index));
      item.appendChild(btn);
      list.appendChild(item);
    });
    stepperEl.replaceChildren(list);
  }

  // 波及アニメの「総時間」を移動距離によらず一定にする（UIアニメ専用・決定論に無関係）。
  //   1ノードあたりの遅延 = TOTAL_MS / ノード数（k）。区間 duration も同スロット幅に収める。
  //   距離が伸びても総時間は TOTAL_MS で頭打ち。スナッピーに（1定数で微調整可）。
  const WAVE_TOTAL_MS = 200;

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function fillOf(index) {
    const item = stepperEl.querySelector(`[data-aip-step-item="${index}"]`);
    return item ? item.querySelector(".c-aip-stepper__fill") : null;
  }
  function dotOf(index) {
    const item = stepperEl.querySelector(`[data-aip-step-item="${index}"]`);
    return item ? item.querySelector(".c-aip-stepper__dot") : null;
  }

  // 波及アニメ用: 変化する区間・丸に段階的な transition-delay を付与して
  //   「線→丸→線→丸…」の順に1ノードずつ染まる（同時発火を避ける）。
  //   総時間を移動距離によらず一定にするため、1ノードあたりの遅延＝TOTAL_MS / ノード数(k)。
  //   各ノードの duration も同じスロット幅にして、最後のノードが TOTAL_MS 付近で着地する。
  //   ※ここでの遅延・duration は UI 演出のみ。buildPrompt/buildNegative には一切関与しない。
  function assignWaveDelays(from, to) {
    // まず全ノードの遅延・duration をリセット（前回の波の残り／個別 duration を消す）。
    steps.forEach((step, index) => {
      const fill = fillOf(index);
      const dot = dotOf(index);
      if (fill) {
        fill.style.transitionDelay = "0ms";
        fill.style.transitionDuration = "";
      }
      if (dot) {
        dot.style.transitionDelay = "0ms";
        dot.style.transitionDuration = "";
      }
    });

    if (from < 0 || from === to || prefersReducedMotion()) return; // 初回・同位置・低モーションは即時

    const seq = [];
    if (to > from) {
      // 前進: 出発の次の区間から、線(fill i)→丸(dot i) の順に左→右へ。
      for (let i = from + 1; i <= to; i += 1) {
        seq.push(fillOf(i), dotOf(i));
      }
    } else {
      // 後退: 出発側から、丸(dot i)→線(fill i) の順に右→左へ色が抜ける。
      for (let i = from; i >= to + 1; i -= 1) {
        seq.push(dotOf(i), fillOf(i));
      }
    }
    const nodeCount = seq.length; // = 通過ノード数 k（線・丸の合計）
    if (nodeCount === 0) return;
    const slot = WAVE_TOTAL_MS / nodeCount; // 1ノードあたりの時間枠（総時間を k で割る）
    seq.forEach((node, order) => {
      if (!node) return;
      node.style.transitionDelay = `${Math.round(order * slot)}ms`;
      node.style.transitionDuration = `${Math.round(slot)}ms`; // スロット幅に収める（重ならず総和=TOTAL_MS）
    });
  }

  function syncStepper() {
    // 遅延を先に仕込んでから状態クラスを更新する（クラス変化が transition を発火）。
    assignWaveDelays(renderedStepIndex, stepIndex);
    steps.forEach((step, index) => {
      const item = stepperEl.querySelector(`[data-aip-step-item="${index}"]`);
      const btn = item.querySelector(".c-aip-stepper__dot");
      // 現在 = aria-current="step" / 到達済み（過去）= is-done / 未到達 = 既定。
      if (index === stepIndex) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
      btn.classList.toggle("is-done", index < stepIndex);
      // 接続線（項目の手前）は、その項目に到達済み（index <= stepIndex）でアクセント色。
      item.classList.toggle("is-reached", index <= stepIndex);
    });
    renderedStepIndex = stepIndex;
  }

  function goToStep(index) {
    if (index < 0 || index > steps.length - 1 || index === stepIndex) return;
    stepIndex = index;
    renderStep();
  }

  // =====================================================
  // ステップ遷移・プレビュー更新
  // =====================================================
  function renderStep() {
    const step = steps[stepIndex];
    formEl.replaceChildren(step.render());
    const qCount = questionCount(); // done を除く質問数（深掘り挿入で伸びる）
    if (step.id !== "done") {
      progressEl.textContent = `質問 ${stepIndex + 1} / ${qCount}: ${step.label}`;
    } else {
      progressEl.textContent = deepDiveEnabled ? "すべてのステップ 完了" : "コア5問 完了";
    }
    prevBtn.disabled = stepIndex === 0;
    nextBtn.hidden = stepIndex === steps.length - 1;
    nextBtn.textContent = stepIndex === qCount - 1 ? "完成へ" : "次へ";
    syncStepper();
  }

  function update() {
    const resolved = resolveState(state);
    promptEl.textContent = buildPrompt(state, lang);
    negativeEl.textContent = buildNegative(state);

    // ⑨ 比率は本文に入れず「値だけ」を提示（§8）。目立つコールアウト＋詳細注記の2段で見せる。
    const aspectValue = getAspectValue(resolved.aspect);
    if (aspectCalloutEl && aspectValueEl) {
      aspectValueEl.textContent = aspectValue || "";
      aspectCalloutEl.hidden = !aspectValue;
    }
    aspectNoteEl.textContent = aspectValue
      ? `Midjourney は --ar ${aspectValue}、Flux / Imagen 系は幅・高さやUI側で指定してください（比率は本文に含めていません）。`
      : "";

    langButtons.forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.dataset.aipLang === lang));
    });
  }

  // ---- 言語トグル（出力プロンプト言語のみ切替 / 初期=英語 §6-2） ----
  langButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      lang = btn.dataset.aipLang === "ja" ? "ja" : "en";
      update();
    });
  });

  // ---- コピー（メインプロンプト=1ボタンで表示中言語をコピー / ネガティブ=英語別欄で独立 §5） ----
  //   言語トグル（右上）で日英を切り替えるため、メインは "prompt" 1系統に統合。
  //   ネガティブは英語専用でトグル対象外＝役割が違うため別ボタンで残す。
  copyButtons.forEach(btn => {
    const originalLabel = btn.textContent;
    btn.addEventListener("click", () => {
      const kind = btn.dataset.aipCopy;
      let text = "";
      if (kind === "prompt") text = buildPrompt(state, lang); // 表示中の言語をコピー
      if (kind === "negative") text = buildNegative(state);

      navigator.clipboard
        .writeText(text)
        .then(() => {
          btn.textContent = "コピーしました";
          copyStatusEl.textContent = `${originalLabel}: コピーしました`;
          window.setTimeout(() => {
            btn.textContent = originalLabel;
          }, 1600);
        })
        .catch(() => {
          copyStatusEl.textContent = "コピーできませんでした。テキストを選択して手動でコピーしてください。";
        });
    });
  });

  // ---- ナビゲーション ----
  prevBtn.addEventListener("click", () => {
    if (stepIndex > 0) {
      stepIndex -= 1;
      renderStep();
    }
  });
  nextBtn.addEventListener("click", () => {
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      renderStep();
    }
  });

  // ---- 静的注記（参考AI注記は定数1箇所から組み立て ★D / ネガティブ注記 §5） ----
  //   本文＋「※モデル例」を2行（別 span）で描画（改行はマークアップで表現）。
  const aiNote = buildReferenceAiNote();
  aiNoteEl.replaceChildren(
    el("span", "p-tool-head__ai-note-line", aiNote.body),
    el("span", "p-tool-head__ai-note-line p-tool-head__ai-note-example", aiNote.modelExample),
  );
  const negativeNoteEl = rootEl.querySelector("[data-aip-negative-note]");
  if (negativeNoteEl) negativeNoteEl.textContent = NEGATIVE_NOTE;

  buildStepper();
  renderStep();
  update();
}

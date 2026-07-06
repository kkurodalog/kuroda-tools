// =====================================================================
// AI画像プロンプト・ビルダー — プロンプト構築ロジック（spec §4・§5）
//   ・buildPrompt / buildNegative は「answerState → 文字列」の純粋関数。
//     乱数・Date.now()・外部API・LLM を一切使わない（決定論 §4-4）。
//     同じ state なら必ず同じ3文字列（promptJa / promptEn / negative）が返る。
//   ・語順は固定（§4-1）: ①画像タイプ → ②被写体 → ⑥構図 → ④光 → ⑤質感
//     → ③雰囲気 → ⑦不完全さ。⑧ネガティブと⑨アスペクト比は本文に入れない。
//   ・既定値の解決（resolveState）も state のみから導出する（subject も state の
//     一部＝同じ入力なら同じ分岐 §2-3）。
// =====================================================================

import { getAspectDefaultForUsage, getOption, TEXTURE_OPTIONS, IMPERFECTION_OPTIONS, NEGATIVE_OPTIONS } from "./dictionary.js";

/**
 * answerState の初期値（コア5問の既定＝控えめデフォルト投入 §0-3）。
 *   null は「ユーザー未指定＝既定に従う」を表し、resolveState が被写体・画像タイプ
 *   から既定を導出する。"none" は「ユーザーが明示的に外した」を表す（既定と区別）。
 *   深掘り⑤⑦の配列も null（＝既定に従う）始まり。UI 実装後は明示配列が入る。
 */
export function createInitialState() {
  return {
    // ① 画像タイプ（単一・既定 type_photo）＋ Web用途（補助・⑨の既定を決める）
    type: "type_photo",
    usage: null,
    // ② 被写体（分岐軸）＋ 自由入力
    subjectType: null, // "person" | "object" | "scene" | null
    subjectText: "",
    // ③ 雰囲気・トーン
    mood: "mood_natural",
    tone: "tone_muted",
    // ④ 光
    lightDirection: "light_left",
    lightSoftness: null, // null=既定（person は light_soft）/ "none"=明示オフ / optionKey
    lightTime: null, // 既定オフ。optionKey か null
    // ⑤ 質感（深掘り / null=既定: object・scene は tex_grain）
    texture: null,
    // ⑥ 構図（コア＝位置のみ / 残りは深掘り）
    compPosition: "comp_left",
    compExtras: [],
    lens: null,
    dof: null,
    // ⑦ 不完全さ（深掘り・既定なし）＋ 年齢感の自由入力（person_age 選択時に差し込む）
    imperfection: [],
    personAge: "",
    // ⑧ ネガティブ（null=既定セット。深掘りUI実装後は明示 key 配列が入る）
    negative: null,
    // ⑨ アスペクト比（null=Web用途から既定を導出）
    aspect: null,
  };
}

/** 写真タイプかどうか（film grain 等の写真前提語のゲート §3-A ①） */
function isPhotoType(typeKey) {
  return typeKey === "type_photo";
}

/** photoOnly な質感 key を写真以外のタイプで落とす */
function filterTextureKeys(keys, typeKey) {
  const photo = isPhotoType(typeKey);
  return keys.filter(key => {
    const option = TEXTURE_OPTIONS.find(item => item.key === key);
    if (!option) return false;
    return photo || !option.photoOnly;
  });
}

/** option が被写体タイプに合致するか（subject 制限なし＝全タイプ可） */
function subjectMatches(option, subjectType) {
  return !option.subject || option.subject.includes(subjectType);
}

/**
 * answerState → 有効値（既定解決済み）を導出する純粋関数。
 *   被写体切替時の方針（02_qa ★要確認1 の実装確定）: ユーザーの明示選択は保持し、
 *   null（未指定）のフィールドだけを被写体・タイプに応じた既定へ再解決する。
 *   被写体が合わない選択（person 専用の⑦等）は出力時にゲートで落とす。
 */
export function resolveState(state) {
  const type = state.type || "type_photo";
  const subjectType = state.subjectType || null;

  // ④ 影の硬軟: person は light_soft 既定オン（§2-3）。"none" は明示オフ
  let lightSoftness = state.lightSoftness;
  if (lightSoftness === null || lightSoftness === undefined) {
    lightSoftness = subjectType === "person" ? "light_soft" : null;
  } else if (lightSoftness === "none") {
    lightSoftness = null;
  }

  // ⑤ 質感: null=既定（object / scene は tex_grain 既定オン §2-3）。明示配列は辞書順に正規化
  //   （toggle 順に依らず語順を固定＝§4-1）。写真以外では photoOnly を落とす。
  let textureKeys;
  if (state.texture === null || state.texture === undefined) {
    textureKeys = TEXTURE_OPTIONS.filter(option => option.defaultFor && option.defaultFor.includes(subjectType)).map(option => option.key);
  } else {
    textureKeys = TEXTURE_OPTIONS.filter(option => state.texture.includes(option.key)).map(option => option.key);
  }
  textureKeys = filterTextureKeys(textureKeys, type);

  // ⑧ ネガティブ: null=既定セット（neg_core 常時 / neg_photo 写真時 / neg_skin 人物時 §5）
  let negativeKeys;
  if (state.negative === null || state.negative === undefined) {
    negativeKeys = NEGATIVE_OPTIONS.filter(option => {
      if (option.defaultWhen === "always") return true;
      if (option.defaultWhen === "photo") return isPhotoType(type);
      if (option.defaultWhen === "person") return subjectType === "person";
      return false;
    }).map(option => option.key);
  } else {
    // 明示選択（深掘りUI実装後）: 被写体が合わない key を落とし、辞書順に正規化（語順固定）
    negativeKeys = NEGATIVE_OPTIONS.filter(option => state.negative.includes(option.key) && subjectMatches(option, subjectType)).map(
      option => option.key,
    );
  }

  // ⑨ アスペクト比: 未指定は Web用途から既定を導出（本文には入れず注記で値だけ出す §8）
  const aspect = state.aspect || getAspectDefaultForUsage(state.usage);

  return {
    type,
    subjectType,
    subjectText: (state.subjectText || "").trim(), // トリムのみ・加工しない（§4-2）
    mood: state.mood || "mood_natural",
    tone: state.tone || "tone_muted",
    lightDirection: state.lightDirection || "light_left",
    lightSoftness,
    lightTime: state.lightTime || null,
    texture: textureKeys,
    compPosition: state.compPosition || "comp_left",
    compExtras: state.compExtras || [],
    lens: state.lens || null,
    dof: state.dof || null,
    // ⑦ 不完全さ: 被写体が合わない項目（person 専用等）を落とし、辞書順に正規化（語順固定 §4-1）
    imperfection: IMPERFECTION_OPTIONS.filter(option => (state.imperfection || []).includes(option.key) && subjectMatches(option, subjectType)).map(
      option => option.key,
    ),
    personAge: (state.personAge || "").trim(), // トリムのみ・加工しない（§4-2）
    negative: negativeKeys,
    aspect,
  };
}

/** ② 被写体の断片（雛形＋自由入力の差し込み §3-A ②） */
function subjectFragment(resolved, lang) {
  const text = resolved.subjectText;
  switch (resolved.subjectType) {
    case "person":
      if (lang === "ja") return text ? `${text}の人物` : "人物";
      return text ? `a person: ${text}` : "a person";
    case "object":
      // 物・商品は自由入力そのまま（雛形なし）。未入力ならスキップ
      return text || null;
    case "scene":
      if (lang === "ja") return text ? `${text}の風景／空間` : "風景／空間";
      return text ? `a scene of ${text}` : "a scene";
    default:
      // 被写体タイプ未選択: 自由入力があればそのまま使う
      return text || null;
  }
}

/**
 * ⑦不完全さの断片配列。person_age は年齢感の自由入力を基本断片へ差し込む（§3-A ⑦）。
 *   自由入力はそのまま差し込むのみ（翻訳せず＝subjectText と同方針・決定論 §4-2）。
 */
function imperfectionFragments(resolved, lang) {
  return resolved.imperfection
    .map(key => {
      const option = getOption(key);
      if (!option) return null;
      const base = lang === "ja" ? option.fragmentJa : option.fragmentEn;
      if (key === "person_age" && resolved.personAge) {
        return lang === "ja" ? `${resolved.personAge}の${base}` : `${base} (${resolved.personAge})`;
      }
      return base;
    })
    .filter(Boolean);
}

/** key 配列 → 指定言語の断片配列（辞書に無い key・空断片はスキップ） */
function fragmentsOf(keys, lang) {
  return keys
    .map(key => {
      const option = getOption(key);
      if (!option) return null;
      return lang === "ja" ? option.fragmentJa : option.fragmentEn;
    })
    .filter(Boolean);
}

/**
 * プロンプト本文を構築する純粋関数（§4）。
 * @param {object} state - answerState
 * @param {"ja"|"en"} lang - 出力言語
 * @returns {string} プロンプト文（ja=読点区切り / en=カンマ区切り・語順固定）
 */
export function buildPrompt(state, lang) {
  const resolved = resolveState(state);
  const fragments = [];

  // 1. ①画像タイプ（写真宣言を必ず先頭に §4-2）
  fragments.push(...fragmentsOf([resolved.type], lang));

  // 2. ②被写体（自由入力含む）
  fragments.push(subjectFragment(resolved, lang));

  // 3. ⑥構図（位置 → 余白 → 焦点 → 絞り）
  fragments.push(...fragmentsOf([resolved.compPosition], lang));
  fragments.push(...fragmentsOf(resolved.compExtras, lang));
  if (resolved.lens) fragments.push(...fragmentsOf([resolved.lens], lang));
  if (resolved.dof) fragments.push(...fragmentsOf([resolved.dof], lang));

  // 4. ④光（方向 → 硬軟 → 時間帯）
  fragments.push(...fragmentsOf([resolved.lightDirection], lang));
  if (resolved.lightSoftness) fragments.push(...fragmentsOf([resolved.lightSoftness], lang));
  if (resolved.lightTime) fragments.push(...fragmentsOf([resolved.lightTime], lang));

  // 5. ⑤質感（grain → 素材 → レンズ / 辞書定義順を維持）
  fragments.push(...fragmentsOf(resolved.texture, lang));

  // 6. ③雰囲気・トーン（印象 → 色味）
  fragments.push(...fragmentsOf([resolved.mood], lang));
  fragments.push(...fragmentsOf([resolved.tone], lang));

  // 7. ⑦不完全さ（candid → 生活感 → 人物専用 / 辞書定義順・person_age は年齢感を差し込む）
  fragments.push(...imperfectionFragments(resolved, lang));

  // 未選択カテゴリはスキップ済み＝区切り文字は二重にならない（§4-2）
  const separator = lang === "ja" ? "、" : ", ";
  return fragments.filter(Boolean).join(separator);
}

/**
 * ネガティブプロンプトを構築する純粋関数（§5）。
 *   英語のみ・重み記法（:1.3 等）なし・カンマ区切り。別欄で提示する。
 */
export function buildNegative(state) {
  const resolved = resolveState(state);
  return resolved.negative
    .map(key => {
      const option = NEGATIVE_OPTIONS.find(item => item.key === key);
      return option ? option.negativeEn : null;
    })
    .filter(Boolean)
    .join(", ");
}

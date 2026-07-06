// =====================================================================
// AI画像プロンプト・ビルダー — プリセット辞書（spec 01_spec.md §1-2 / §3-A）
//   ・全 optionKey は fragmentJa / fragmentEn を必ず対で持つ（日英で内容がズレない）
//   ・9カテゴリ完成形のデータ構造（MVP は UI 側がコア5問のみ / 深掘り⑤⑦⑧⑨は辞書のみ先行）
//   ・被写体分岐は subject（person / object / scene）で制御（§2-3）
//   ・既定値は defaultFor（true = 全被写体で既定オン / 配列 = 該当被写体のみ既定オン）
//   ・photoOnly: 写真前提の語彙（film grain 等）。イラスト/3D/抽象では出さない（§3-A ①）
//   ・乱数・時刻・API を一切含まない静的データ（決定論の土台 §4-4）
// =====================================================================

/** 被写体タイプ（§1-2 SubjectType） */
export const SUBJECT_TYPES = ["person", "object", "scene"];

// ---------------------------------------------------------------------
// ① 画像タイプ（コア・単一選択・既定 type_photo）
// ---------------------------------------------------------------------
export const TYPE_OPTIONS = [
  { key: "type_photo", labelJa: "写真（実写）", fragmentJa: "写真、実写", fragmentEn: "RAW photo, photorealistic", group: "type", default: true },
  { key: "type_illust", labelJa: "イラスト", fragmentJa: "イラスト", fragmentEn: "illustration", group: "type" },
  { key: "type_3d", labelJa: "3D / CG", fragmentJa: "3Dレンダリング", fragmentEn: "3D render", group: "type" },
  { key: "type_abstract", labelJa: "抽象・テクスチャ", fragmentJa: "抽象的なビジュアル", fragmentEn: "abstract visual", group: "type" },
];

// ① 補助選択: Web用途（プロンプト本文には出さず ⑨アスペクト比の既定を決める / §3-A ①）
export const USAGE_OPTIONS = [
  { key: "usage_hero", labelJa: "ヒーロー画像", aspectDefault: "ar_169" },
  { key: "usage_bg", labelJa: "背景", aspectDefault: "ar_169" },
  { key: "usage_eyecatch", labelJa: "アイキャッチ・SNS", aspectDefault: "ar_11" },
  { key: "usage_person", labelJa: "人物セクション", aspectDefault: "ar_45" },
  { key: "usage_product", labelJa: "商品写真", aspectDefault: "ar_32" },
  { key: "usage_deco", labelJa: "装飾", aspectDefault: "ar_169" },
];

// ---------------------------------------------------------------------
// ② 被写体・主題（コア・分岐軸・自由入力1欄 / §3-A ②）
//   自由入力はトリムして雛形に差し込むのみ（加工しない＝決定論 §4-2）
// ---------------------------------------------------------------------
export const SUBJECT_OPTIONS = [
  { key: "subj_person", labelJa: "人物", subjectType: "person" },
  { key: "subj_object", labelJa: "物・商品", subjectType: "object" },
  { key: "subj_scene", labelJa: "空間・風景", subjectType: "scene" },
];

// ---------------------------------------------------------------------
// ③ 雰囲気・トーン（コア / 印象6＋色味3 / §3-A ③）
// ---------------------------------------------------------------------
export const MOOD_OPTIONS = [
  { key: "mood_calm", labelJa: "落ち着いた", fragmentJa: "落ち着いた雰囲気", fragmentEn: "calm, serene mood", group: "mood" },
  { key: "mood_friendly", labelJa: "親しみやすい", fragmentJa: "親しみやすい雰囲気", fragmentEn: "warm, friendly mood", group: "mood" },
  { key: "mood_premium", labelJa: "高級感", fragmentJa: "上質で洗練された雰囲気", fragmentEn: "premium, refined mood", group: "mood" },
  { key: "mood_natural", labelJa: "自然体", fragmentJa: "自然体の雰囲気", fragmentEn: "natural, candid mood", group: "mood", default: true },
  { key: "mood_clean", labelJa: "清潔感", fragmentJa: "清潔感のある明るい雰囲気", fragmentEn: "clean, bright mood", group: "mood" },
  { key: "mood_moody", labelJa: "落ち着いた陰影", fragmentJa: "陰影のある落ち着いた雰囲気", fragmentEn: "moody, low-key mood", group: "mood" },
];

// 色味（tone_muted は S3 過剰彩度対策で既定オン＝控えめデフォルト投入 §0-3）
export const TONE_OPTIONS = [
  {
    key: "tone_muted",
    labelJa: "彩度控えめ",
    fragmentJa: "自然な色味、彩度控えめ",
    fragmentEn: "natural color palette, muted tones",
    group: "tone",
    default: true,
  },
  { key: "tone_earthy", labelJa: "アーシー", fragmentJa: "アーシーな配色", fragmentEn: "earthy color palette", group: "tone" },
  { key: "tone_warm", labelJa: "暖色寄り", fragmentJa: "暖かみのある色味", fragmentEn: "warm color grading", group: "tone" },
];

// ---------------------------------------------------------------------
// ④ 光（コア / 実機確定 lighting §6-C / §3-A ④）
// ---------------------------------------------------------------------
// コア＝光の方向（必須・1つ・既定 light_left）
export const LIGHT_DIRECTION_OPTIONS = [
  {
    key: "light_left",
    labelJa: "左から",
    fragmentJa: "左側からの光、右側にできる影",
    fragmentEn: "light coming from the left, shadows on the right",
    group: "light",
    default: true,
  },
  {
    key: "light_right",
    labelJa: "右から",
    fragmentJa: "右側からの光、左側にできる影",
    fragmentEn: "light coming from the right, shadows on the left",
    group: "light",
  },
  { key: "light_back", labelJa: "逆光", fragmentJa: "被写体の背後からの光（逆光）", fragmentEn: "backlight from behind the subject", group: "light" },
  { key: "light_top", labelJa: "上から", fragmentJa: "上方からの自然光", fragmentEn: "natural light from above", group: "light" },
  {
    key: "light_window",
    labelJa: "窓から",
    fragmentJa: "横の窓から差し込む光",
    fragmentEn: "light streaming in through a side window",
    group: "light",
  },
];

// 加える＝影の硬軟（person は light_soft 既定オン / object・scene は任意 §2-3）
export const LIGHT_SOFTNESS_OPTIONS = [
  {
    key: "light_soft",
    labelJa: "柔らかい影・拡散光",
    fragmentJa: "柔らかい影、柔らかく拡散した光",
    fragmentEn: "soft shadows, soft diffused light",
    group: "light",
    defaultFor: ["person"],
  },
  { key: "light_hard", labelJa: "くっきりした影", fragmentJa: "くっきりとした影、硬い光", fragmentEn: "hard shadows, direct light", group: "light" },
];

// 任意＝時間帯/天候（既定オフ・注記必須 §3-A ④）
export const LIGHT_TIME_OPTIONS = [
  { key: "time_golden", labelJa: "ゴールデンアワー", fragmentJa: "ゴールデンアワーの夕日", fragmentEn: "golden hour sunlight", group: "light" },
  { key: "time_morning", labelJa: "午前の自然光", fragmentJa: "午前の柔らかな自然光", fragmentEn: "soft morning daylight", group: "light" },
  { key: "time_overcast", labelJa: "曇天", fragmentJa: "曇天の柔らかな自然光", fragmentEn: "soft overcast daylight", group: "light" },
  { key: "time_blue", labelJa: "ブルーアワー", fragmentJa: "夕暮れのブルーアワー", fragmentEn: "blue hour", group: "light" },
];

// UI注記（時間帯欄の直下に必須表示 §3-A ④ / §7-2）
export const LIGHT_TIME_NOTE = "時間帯・天候は単独だと演出過剰になりやすいため、柔らかい影/拡散光とセットで使うのがおすすめです（既定オフ）。";

// ---------------------------------------------------------------------
// ⑤ 質感・素材感（深掘り / 実機確定 texture §6-C / §3-A ⑤）
//   物・素材向けに専念（人物の肌質感は⑦ person_pores に一本化）
//   MVP: 辞書＋ビルドロジックのみ先行（UI は深掘り段で投入）
// ---------------------------------------------------------------------
export const TEXTURE_OPTIONS = [
  {
    key: "tex_grain",
    labelJa: "自然な粒状感",
    fragmentJa: "自然なフィルムの粒状感",
    fragmentEn: "natural film grain",
    group: "texture",
    defaultFor: ["object", "scene"],
    photoOnly: true,
  },
  {
    key: "tex_noise",
    labelJa: "わずかなノイズ",
    fragmentJa: "シャドウ部のわずかなセンサーノイズ、アナログ写真らしい微細な揺らぎ",
    fragmentEn: "subtle sensor noise in the shadows, analog imperfections",
    group: "texture",
    photoOnly: true,
  },
  {
    key: "tex_material",
    labelJa: "素材のディテール",
    fragmentJa: "素材表面の細かな質感（木目・布の織り目・金属の質感など）",
    fragmentEn: "fine material texture (wood grain, woven fabric, metal surface)",
    group: "texture",
  },
  {
    key: "tex_lens",
    labelJa: "レンズの不完全さ",
    fragmentJa: "周辺部のわずかなレンズ歪み",
    fragmentEn: "subtle lens distortion at the edges",
    group: "texture",
    photoOnly: true,
  },
];

// ---------------------------------------------------------------------
// ⑥ 構図・カメラ（コア＝位置のみ / 深掘り＝余白・焦点距離・被写界深度 / §3-A ⑥）
// ---------------------------------------------------------------------
export const COMP_POSITION_OPTIONS = [
  {
    key: "comp_left",
    labelJa: "左寄せ",
    fragmentJa: "被写体を画面の左1/3に配置した三分割構図",
    fragmentEn: "rule of thirds, subject at the left third",
    group: "composition",
    default: true,
  },
  {
    key: "comp_right",
    labelJa: "右寄せ",
    fragmentJa: "被写体を画面の右1/3に配置した三分割構図",
    fragmentEn: "rule of thirds, subject at the right third",
    group: "composition",
  },
  {
    key: "comp_center",
    labelJa: "中央",
    fragmentJa: "被写体を中央に配置（意図的な中央構図）",
    fragmentEn: "centered composition (intentional)",
    group: "composition",
  },
];

// 任意＝余白・視線誘導（深掘り）
export const COMP_EXTRA_OPTIONS = [
  {
    key: "comp_space",
    labelJa: "余白を活かす",
    fragmentJa: "余白を活かした構図",
    fragmentEn: "composition with negative space",
    group: "composition",
  },
  { key: "comp_lead", labelJa: "視線誘導", fragmentJa: "視線を導く線を使った構図", fragmentEn: "leading lines", group: "composition" },
];

// 任意＝焦点距離（深掘り・既定オフ＝控えめ投入 §3-A ⑥）
export const LENS_OPTIONS = [
  { key: "lens_35", labelJa: "35mm（自然）", fragmentJa: "35mmレンズで撮影", fragmentEn: "shot on a 35mm lens", group: "composition" },
  {
    key: "lens_50",
    labelJa: "50mm（視覚に近い）",
    fragmentJa: "50mmレンズで撮影（人間の視覚に近い）",
    fragmentEn: "shot on a 50mm lens",
    group: "composition",
  },
  {
    key: "lens_85",
    labelJa: "85mm（ポートレート）",
    fragmentJa: "85mmのポートレートレンズで撮影",
    fragmentEn: "shot on an 85mm portrait lens",
    group: "composition",
  },
];

// 任意＝被写界深度（深掘り）
export const DOF_OPTIONS = [
  {
    key: "dof_shallow",
    labelJa: "背景をぼかす",
    fragmentJa: "浅い被写界深度で背景は柔らかくボケている",
    fragmentEn: "shallow depth of field, softly blurred background",
    group: "composition",
  },
  {
    key: "dof_deep",
    labelJa: "全体にピント",
    fragmentJa: "全体にピントの合った深い被写界深度",
    fragmentEn: "deep depth of field, everything in focus",
    group: "composition",
  },
];

// ---------------------------------------------------------------------
// ⑦ 不完全さ／リアリティ（深掘り / 人物専用項目あり / §3-A ⑦）
//   MVP: 辞書のみ先行。person_age の自由入力（年齢感）差し込みは深掘り実装時に対応
// ---------------------------------------------------------------------
export const IMPERFECTION_OPTIONS = [
  {
    key: "imp_candid",
    labelJa: "スナップ風（不意の瞬間）",
    fragmentJa: "カメラを意識していないスナップ風",
    fragmentEn: "candid shot, unaware of the camera",
    group: "imperfection",
  },
  {
    key: "imp_lived",
    labelJa: "生活感",
    fragmentJa: "生活感のある自然な環境",
    fragmentEn: "lived-in atmosphere, natural environment",
    group: "imperfection",
  },
  {
    key: "person_pores",
    labelJa: "自然な肌（毛穴）",
    fragmentJa: "自然な肌質、見える毛穴",
    fragmentEn: "natural skin texture, visible pores",
    group: "imperfection",
    subject: ["person"],
  },
  {
    key: "person_eyes",
    labelJa: "目の反射",
    fragmentJa: "目の自然なキャッチライトと潤い",
    fragmentEn: "natural eye reflections, catchlight in the eyes",
    group: "imperfection",
    subject: ["person"],
  },
  {
    key: "person_asym",
    labelJa: "自然な非対称",
    fragmentJa: "顔のわずかな自然な左右非対称",
    fragmentEn: "slight natural facial asymmetry",
    group: "imperfection",
    subject: ["person"],
  },
  {
    key: "person_age",
    labelJa: "年齢感を明示",
    fragmentJa: "自然な表情",
    fragmentEn: "natural expression",
    group: "imperfection",
    subject: ["person"],
  },
];

// UI注記（person_pores 欄 / §3-A ⑦・§7-2 / 深掘りUI実装時に表示）
export const PERSON_PORES_NOTE = "最近の高品質な画像AIでは肌は十分自然に出ます。のっぺりが気になる場合だけオンにしてください。";

// ---------------------------------------------------------------------
// ⑧ 避けたい要素＝ネガティブ（別欄・英語のみ・重み記法なし＝★3 / §3-A ⑧・§5）
//   defaultWhen: "always" ＝常時既定オン / "photo" ＝写真タイプ時既定オン /
//                "person" ＝人物時既定オン / なし＝任意（明示選択時のみ）
// ---------------------------------------------------------------------
export const NEGATIVE_OPTIONS = [
  {
    key: "neg_core",
    labelJa: "基本（画質・破綻）",
    negativeEn: "blurry, low quality, watermark, text, signature, extra fingers, mutated hands, bad anatomy, disfigured, deformed",
    defaultWhen: "always",
  },
  {
    key: "neg_photo",
    labelJa: "写真化（絵っぽさ除去）",
    negativeEn: "cartoon, anime, illustration, painting, 3d render, cgi, digital art",
    defaultWhen: "photo",
  },
  {
    key: "neg_skin",
    labelJa: "プラ肌除去（人物）",
    negativeEn: "plastic skin, waxy skin, poreless skin, airbrushed, beauty filter",
    defaultWhen: "person",
  },
  { key: "neg_face", labelJa: "顔破綻除去（人物）", negativeEn: "distorted face, asymmetrical eyes, dead eyes, bad teeth", subject: ["person"] },
  { key: "neg_extra", labelJa: "不要物除去", negativeEn: "logo, username, jpeg artifacts, lowres" },
];

// ネガティブ欄の注記（§5・必須表示）
export const NEGATIVE_NOTE =
  "ネガティブプロンプトは対応するAIでのみ有効です（記法を持たないAIもあります）。Midjourney は --no、Stable Diffusion 系はネガティブ欄に貼ってください。";

// ---------------------------------------------------------------------
// ⑨ アスペクト比（深掘り / 本文に入れず注記で値だけ出す §8 / §3-A ⑨）
// ---------------------------------------------------------------------
export const ASPECT_OPTIONS = [
  { key: "ar_169", labelJa: "横長 16:9", value: "16:9", default: true },
  { key: "ar_11", labelJa: "正方形 1:1", value: "1:1" },
  { key: "ar_45", labelJa: "縦長 4:5", value: "4:5" },
  { key: "ar_32", labelJa: "横 3:2", value: "3:2" },
  { key: "ar_916", labelJa: "縦長 9:16", value: "9:16" },
];

// ---------------------------------------------------------------------
// 参考AI注記（★D 賞味期限管理: モデル例と年をこの定数1箇所に集約 / §6-3）
//   更新はこのオブジェクトの1点修正で済む（文言テンプレは buildReferenceAiNote）
// ---------------------------------------------------------------------
export const REFERENCE_AI_NOTE = {
  asOf: "2026年時点",
  models: ["Flux 2", "Imagen 4", "GPT Image 2"],
};

/**
 * 参考AI注記を組み立てる（年付き・例示・断定しない §6-3 確定文言）。
 *   本文と「※モデル例」を分けて返す（1定数集約★D は維持 / 描画側で改行して2行表示）。
 */
export function buildReferenceAiNote() {
  return {
    body: "このプロンプトは特定のAI専用ではありません。モデルは入れ替わるため、お使いのAIに合わせて調整してください。",
    modelExample: `※画像生成に強いAIの例（${REFERENCE_AI_NOTE.asOf}）: ${REFERENCE_AI_NOTE.models.join(" / ")} など。`,
  };
}

// ---------------------------------------------------------------------
// 参照ヘルパー（key → option の逆引き。表示・ビルド共通）
// ---------------------------------------------------------------------
const ALL_FRAGMENT_OPTIONS = [
  ...TYPE_OPTIONS,
  ...MOOD_OPTIONS,
  ...TONE_OPTIONS,
  ...LIGHT_DIRECTION_OPTIONS,
  ...LIGHT_SOFTNESS_OPTIONS,
  ...LIGHT_TIME_OPTIONS,
  ...TEXTURE_OPTIONS,
  ...COMP_POSITION_OPTIONS,
  ...COMP_EXTRA_OPTIONS,
  ...LENS_OPTIONS,
  ...DOF_OPTIONS,
  ...IMPERFECTION_OPTIONS,
];

const OPTION_MAP = new Map(ALL_FRAGMENT_OPTIONS.map(option => [option.key, option]));

/** optionKey から辞書エントリを引く（存在しないキーは undefined） */
export function getOption(key) {
  return OPTION_MAP.get(key);
}

/** アスペクト比 key → 表示値（"16:9" 等）。未指定は null */
export function getAspectValue(key) {
  const found = ASPECT_OPTIONS.find(option => option.key === key);
  return found ? found.value : null;
}

/** Web用途 key → アスペクト比の既定 key（用途未選択は全体既定 ar_169） */
export function getAspectDefaultForUsage(usageKey) {
  const found = USAGE_OPTIONS.find(option => option.key === usageKey);
  return found ? found.aspectDefault : "ar_169";
}

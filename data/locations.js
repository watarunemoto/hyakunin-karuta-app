// 歌に登場する地名データ（別ファイルで管理）
// poemId -> locations配列
const POEM_LOCATIONS = {
  1: [],
  2: [
    { name: "天の香具山", modern: "奈良県橿原市", desc: "大和三山のひとつ。古代より神聖な山とされた。", wiki: "https://ja.wikipedia.org/wiki/香久山" }
  ],
  3: [],
  4: [
    { name: "田子の浦", modern: "静岡県富士市", desc: "駿河国の海岸。富士山を望む景勝地。", wiki: "https://ja.wikipedia.org/wiki/田子の浦" },
    { name: "富士山", modern: "静岡県・山梨県", desc: "日本最高峰の霊峰。古来より多くの歌に詠まれた。", wiki: "https://ja.wikipedia.org/wiki/富士山" }
  ],
  5: [],
  6: [],
  7: [],
  8: [
    { name: "宇治山", modern: "京都府宇治市", desc: "宇治川沿いの山。喜撰法師が隠棲したとされる。", wiki: "https://ja.wikipedia.org/wiki/宇治市" }
  ],
  9: [],
  10: [
    { name: "逢坂の関", modern: "滋賀県大津市逢坂", desc: "都と東国を結ぶ交通の要所。多くの歌に詠まれた歌枕。", wiki: "https://ja.wikipedia.org/wiki/逢坂関" }
  ],
  11: [
    { name: "隠岐", modern: "島根県隠岐郡", desc: "日本海の離島。流罪の地として知られる。", wiki: "https://ja.wikipedia.org/wiki/隠岐諸島" }
  ],
  12: [],
  13: [
    { name: "筑波山", modern: "茨城県つくば市・桜川市", desc: "「西の富士、東の筑波」と称される関東の名峰。", wiki: "https://ja.wikipedia.org/wiki/筑波山" },
    { name: "男女川", modern: "茨城県筑波山", desc: "筑波山から流れ下る川。古来、恋の歌に詠まれた。", wiki: "https://ja.wikipedia.org/wiki/男女川" }
  ],
  14: [
    { name: "陸奥（信夫郡）", modern: "福島県福島市", desc: "しのぶもぢずりの染め物で有名な地域。", wiki: "https://ja.wikipedia.org/wiki/信夫郡" }
  ],
  15: [],
  16: [
    { name: "因幡国", modern: "鳥取県東部", desc: "現在の鳥取県東部にあたる旧国。因幡山も近い。", wiki: "https://ja.wikipedia.org/wiki/因幡国" }
  ],
  17: [
    { name: "竜田川", modern: "奈良県生駒郡斑鳩町", desc: "紅葉の名所として有名な歌枕。大和川の支流。", wiki: "https://ja.wikipedia.org/wiki/竜田川" }
  ],
  18: [
    { name: "住吉", modern: "大阪府大阪市住吉区", desc: "住吉大社で有名な地。和歌・海の神として信仰された。", wiki: "https://ja.wikipedia.org/wiki/住吉大社" }
  ],
  19: [
    { name: "難波潟", modern: "大阪府大阪市", desc: "大阪湾の古称。難波（なにわ）は現在の大阪の古名。", wiki: "https://ja.wikipedia.org/wiki/難波" }
  ],
  20: [
    { name: "難波", modern: "大阪府大阪市", desc: "現在の大阪の古名。澪標（みをつくし）で有名。", wiki: "https://ja.wikipedia.org/wiki/難波" }
  ],
  21: [],
  22: [],
  23: [],
  24: [
    { name: "手向山", modern: "京都府京都市東山区", desc: "京都東山にある山。旅の安全を祈る場所として知られた。", wiki: "https://ja.wikipedia.org/wiki/手向山八幡宮" }
  ],
  25: [
    { name: "逢坂山", modern: "滋賀県大津市", desc: "都と東国を結ぶ関所があった山。「逢う」の掛け言葉でも有名。", wiki: "https://ja.wikipedia.org/wiki/逢坂関" }
  ],
  26: [
    { name: "小倉山", modern: "京都府京都市右京区", desc: "嵐山の東に位置する山。紅葉の名所。", wiki: "https://ja.wikipedia.org/wiki/小倉山_(京都市)" }
  ],
  27: [
    { name: "みかの原", modern: "京都府木津川市加茂町", desc: "奈良時代に恭仁京が置かれた地。いづみ川が流れる。", wiki: "https://ja.wikipedia.org/wiki/恭仁京" }
  ],
  28: [],
  29: [],
  30: [],
  31: [
    { name: "吉野", modern: "奈良県吉野郡吉野町", desc: "桜と雪で名高い歌枕。古代から都が置かれた歴史ある地。", wiki: "https://ja.wikipedia.org/wiki/吉野町" }
  ],
  32: [],
  33: [],
  34: [
    { name: "高砂", modern: "兵庫県高砂市", desc: "相生の松で有名な地。謡曲「高砂」の舞台。", wiki: "https://ja.wikipedia.org/wiki/高砂市" }
  ],
  35: [],
  36: [],
  37: [],
  38: [],
  39: [],
  40: [],
  41: [],
  42: [
    { name: "末の松山", modern: "宮城県多賀城市", desc: "どんな大波も越えないとされた伝説の地。変わらぬ愛の象徴。", wiki: "https://ja.wikipedia.org/wiki/末の松山" }
  ],
  43: [],
  44: [],
  45: [],
  46: [
    { name: "由良", modern: "京都府宮津市", desc: "丹後国（現・京都府北部）の海峡。流れの速い海峡で有名。", wiki: "https://ja.wikipedia.org/wiki/由良_(宮津市)" }
  ],
  47: [],
  48: [],
  49: [],
  50: [],
  51: [
    { name: "伊吹山", modern: "滋賀県・岐阜県県境", desc: "もぐさ（さしも草）の産地として有名な山。日本百名山のひとつ。", wiki: "https://ja.wikipedia.org/wiki/伊吹山" }
  ],
  52: [],
  53: [],
  54: [],
  55: [
    { name: "大覚寺（滝）", modern: "京都府京都市右京区", desc: "嵯峨天皇が離宮として建てた寺。かつて名瀑があった。", wiki: "https://ja.wikipedia.org/wiki/大覚寺" }
  ],
  56: [],
  57: [],
  58: [
    { name: "有馬山・猪名川", modern: "兵庫県神戸市北区・川西市", desc: "有馬温泉で名高い山と、その麓を流れる川。", wiki: "https://ja.wikipedia.org/wiki/有馬温泉" }
  ],
  59: [],
  60: [
    { name: "大江山", modern: "京都府福知山市・宮津市", desc: "丹後への道にある山。鬼の酒呑童子の伝説で有名。", wiki: "https://ja.wikipedia.org/wiki/大江山" },
    { name: "生野", modern: "兵庫県朝来市", desc: "但馬国の地名。京都と山陰を結ぶ街道が通る。", wiki: "https://ja.wikipedia.org/wiki/生野_(朝来市)" },
    { name: "天橋立", modern: "京都府宮津市", desc: "日本三景のひとつ。宮津湾に突き出た砂嘴。", wiki: "https://ja.wikipedia.org/wiki/天橋立" }
  ],
  61: [
    { name: "奈良", modern: "奈良県奈良市", desc: "奈良時代の都・平城京が置かれた地。世界遺産の古寺が多い。", wiki: "https://ja.wikipedia.org/wiki/奈良市" }
  ],
  62: [
    { name: "逢坂の関", modern: "滋賀県大津市", desc: "都と東国を結ぶ要所。清少納言の機知ある歌の舞台。", wiki: "https://ja.wikipedia.org/wiki/逢坂関" }
  ],
  63: [],
  64: [
    { name: "宇治川", modern: "京都府宇治市", desc: "琵琶湖から流れ出る川の中流域。源氏物語の舞台としても有名。", wiki: "https://ja.wikipedia.org/wiki/宇治川" }
  ],
  65: [],
  66: [
    { name: "大峰山", modern: "奈良県吉野郡天川村", desc: "修験道の聖地。世界遺産「紀伊山地の霊場と参詣道」の一部。", wiki: "https://ja.wikipedia.org/wiki/大峰山" }
  ],
  67: [],
  68: [],
  69: [
    { name: "三室山", modern: "奈良県生駒郡斑鳩町", desc: "竜田川のほとりにある山。紅葉の名所。", wiki: "https://ja.wikipedia.org/wiki/三室山_(奈良県)" },
    { name: "竜田川", modern: "奈良県生駒郡斑鳩町", desc: "紅葉の名所として名高い歌枕。在原業平の歌でも有名。", wiki: "https://ja.wikipedia.org/wiki/竜田川" }
  ],
  70: [
    { name: "大原", modern: "京都府京都市左京区", desc: "比叡山の西に位置する山里。三千院・寂光院で有名。", wiki: "https://ja.wikipedia.org/wiki/大原_(京都市)" }
  ],
  71: [],
  72: [
    { name: "高師の浜", modern: "大阪府高石市", desc: "摂津国の歌枕。「あだ波」が立つことで知られた海岸。", wiki: "https://ja.wikipedia.org/wiki/高石市" }
  ],
  73: [
    { name: "高砂山", modern: "兵庫県高砂市", desc: "相生の松で名高い地。謡曲「高砂」の舞台。", wiki: "https://ja.wikipedia.org/wiki/高砂市" }
  ],
  74: [
    { name: "初瀬（長谷寺）", modern: "奈良県桜井市初瀬", desc: "日本最古の観音霊場。恋の成就を祈る参詣者が多かった。", wiki: "https://ja.wikipedia.org/wiki/長谷寺" }
  ],
  75: [],
  76: [],
  77: [],
  78: [
    { name: "淡路島", modern: "兵庫県淡路市ほか", desc: "瀬戸内海最大の島。古来、都への玄関口として歌に詠まれた。", wiki: "https://ja.wikipedia.org/wiki/淡路島" },
    { name: "須磨", modern: "兵庫県神戸市須磨区", desc: "源氏物語の須磨の巻の舞台。古くから歌枕として有名。", wiki: "https://ja.wikipedia.org/wiki/須磨区" }
  ],
  79: [],
  80: [],
  81: [],
  82: [],
  83: [],
  84: [],
  85: [],
  86: [],
  87: [],
  88: [
    { name: "難波江", modern: "大阪府大阪市", desc: "難波（現・大阪）の入り江。葦が生い茂ることで有名。", wiki: "https://ja.wikipedia.org/wiki/難波" }
  ],
  89: [],
  90: [
    { name: "雄島", modern: "宮城県宮城郡松島町", desc: "松島湾にある島。海人（漁師）が多く住んでいた。", wiki: "https://ja.wikipedia.org/wiki/雄島_(宮城県)" }
  ],
  91: [],
  92: [],
  93: [],
  94: [
    { name: "吉野", modern: "奈良県吉野郡吉野町", desc: "古代の都が置かれた地。桜・雪・秋風の歌枕として名高い。", wiki: "https://ja.wikipedia.org/wiki/吉野町" }
  ],
  95: [
    { name: "比叡山", modern: "滋賀県大津市・京都府京都市", desc: "天台宗総本山・延暦寺がある山。「杣（そま）」は木材を切り出す山のこと。", wiki: "https://ja.wikipedia.org/wiki/比叡山" }
  ],
  96: [],
  97: [
    { name: "松帆の浦", modern: "兵庫県南あわじ市", desc: "淡路島の北端にある海岸。「待つ」の掛け言葉で歌に詠まれた。", wiki: "https://ja.wikipedia.org/wiki/松帆の浦" }
  ],
  98: [
    { name: "上賀茂神社（御物忌川）", modern: "京都府京都市北区", desc: "「ならの小川」は上賀茂神社を流れる御物忌川の別名。夏の禊が行われた。", wiki: "https://ja.wikipedia.org/wiki/賀茂別雷神社" }
  ],
  99: [],
  100: [
    { name: "佐渡", modern: "新潟県佐渡市", desc: "日本海の離島。順徳院が承久の乱後に流された地。", wiki: "https://ja.wikipedia.org/wiki/佐渡島" }
  ]
};

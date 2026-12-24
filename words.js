// 単語リスト。区切りは「、」。英語は小文字で書く。
// strong = 2点（ふつう設定なら1語で消える） / weak = 1点（2種類そろうと消える）
const NAGI_WORDS = {
  politics: {
    label: '政治',
    strong: `
      政治家、政治的、政治資金、政治団体、政権、与党、野党、内閣、首相、総理大臣、大統領、国会議員、衆議院、参議院、
      衆院選、参院選、都知事選、県知事選、統一地方選、選挙戦、選挙区、選挙演説、街頭演説、出馬、投票率、比例代表、
      自民党、公明党、立憲民主党、国民民主党、日本維新の会、維新の会、共産党、社民党、れいわ新選組、参政党、日本保守党、
      チームみらい、中道改革連合、民主党、共和党、改憲、護憲、憲法改正、憲法9条、財務省解体、裏金、
      高市早苗、高市総理、高市首相、高市政権、石破茂、岸田文雄、安倍晋三、菅義偉、麻生太郎、小泉進次郎、河野太郎、
      玉木雄一郎、野田佳彦、枝野幸男、蓮舫、神谷宗幣、志位和夫、小池百合子、石丸伸二、斎藤元彦、立花孝志、百田尚樹、
      左翼、右翼、極左、極右、ネトウヨ、パヨク、リベラル派、保守派、保守層、反日、嫌韓、嫌中、売国、媚中、
      不法移民、移民政策、移民問題、外国人参政権、外国人問題、抗議デモ、デモ行進、デモ隊、反政府、
      トランプ大統領、トランプ政権、トランプ氏、トランプ関税、バイデン、プーチン、習近平、ゼレンスキー、ネタニヤフ、
      ガザ、ハマス、パレスチナ、ウクライナ侵攻、ウクライナ戦争、台湾有事、慰安婦、靖国、
      donald trump、president trump、trump administration、biden、kamala harris、maga、republicans、democrats、gop、
      left-wing、right-wing、far-left、far-right、leftist、leftists、fascist、fascism、white house、
      gaza、hamas、palestine、netanyahu、putin、zelensky、geopolitics、politicians`,
    weak: `
      政治、政府、政党、政策、選挙、総選挙、投票、議員、国会、総理、大臣、知事、官僚、財務省、増税、減税、消費税、
      高市、石破、岸田、安倍、トランプ、リベラル、保守、移民、難民、外国人、共産主義、社会主義、資本主義、民主主義、
      独裁、国防、防衛費、核武装、核兵器、戦争、侵攻、制裁、デモ、陰謀論、プロパガンダ、偏向報道、オールドメディア、マスゴミ、
      ウクライナ、ロシア、イスラエル、イラン、中国人、韓国人、在日、
      trump、politics、political、politician、election、vote、voters、senate、senator、congress、parliament、government、
      president、governor、mayor、lawmakers、political protest、pro-democracy、pentagon、deport、deportation、dictator、
      immigration、immigrants、tariff、tariffs、socialism、communism、capitalism、israel、ukraine、war、liberals、conservatives、propaganda`,
  },
  polcor: {
    label: 'ポリコレ・ジェンダー論争',
    strong: `
      ポリコレ、ポリティカルコレクトネス、ポリティカル・コレクトネス、ツイフェミ、フェミニズム、アンチフェミ、
      キャンセルカルチャー、文化盗用、ホワイトウォッシュ、ジェンダーレストイレ、性自認、トランス女性、トランスヘイト、
      ミソジニー、ミサンドリー、家父長制、女性専用車両、男性差別、女性差別、逆差別、人種差別、黒人差別、性的搾取、
      アファーマティブアクション、クオータ制、ルッキズム、ヘイトスピーチ、弱者男性、女尊男卑、男尊女卑、
      political correctness、politically correct、cancel culture、wokeness、anti-woke、woke agenda、woke culture、
      woke ideology、woke mind、go woke、gone woke、feminazi、misogyny、misandry、toxic masculinity、patriarchy、
      culture war、white privilege、dei hire、sjw、sjws`,
    weak: `
      フェミ、フェミニスト、ジェンダー、ジェンダーレス、トランスジェンダー、lgbt、lgbtq、lgbtq+、多様性、差別、差別的、
      マイノリティ、マジョリティ、性的消費、表現の自由、表現規制、不謹慎、ヘイト、レイシスト、レイシズム、
      セクハラ、女性蔑視、女性の権利、男性の権利、黒人、白人、黒人化、
      feminism、feminist、feminists、dei、transgender、racist、racism、sexist、sexism、gender、diversity`,
  },
  ragebait: {
    label: '対立煽り・炎上',
    strong: `
      レイジベイト、対立煽り、男女論、男女対立、批判殺到、非難殺到、苦情殺到、怒りの声、非難轟々、大炎上、炎上商法、
      これだから女は、これだから男は、これだから日本は、日本終了、日本終わった、日本オワタ、子持ち様、老害、情弱、
      完全論破、論破王、公開処刑、晒し上げ、私人逮捕、迷惑系、ゆとり世代は、z世代は、
      ragebait、rage bait、rage-bait、destroys liberals、gets destroyed、gets owned、karen`,
    weak: `
      炎上、論破、物議、賛否両論、悲報、胸糞、胸くそ、末路、発狂、ブチギレ、激怒、暴言、許せない、許すな、民度、嘘松、
      スカッと、修羅場、頭おかしい、頭がおかしい、気持ち悪い、キモい、バカばっか、馬鹿ばっか、非常識、dqn、毒親、
      叩かれ、批判、晒す、晒し、クズ、ゴミ人間、頂き女子、専業主婦、マウント、ひろゆき、暴露、謝罪しろ、
      outrage、outraged、meltdown、triggered、backlash、controversy、controversial、disgusting、debunked、clown world`,
  },
};

// 紛らわしいが無関係な語。判定の前に取り除く。
const NAGI_IGNORE = `
  左翼手、右翼手、左翼線、右翼線、左翼席、右翼席、左翼スタンド、右翼スタンド、左翼フェンス、右翼フェンス、
  差別化、無差別級、国会図書館、フェミニン、保守点検、保守作業、保守契約、保守運用、保守性、保守サポート、
  安倍晴明、人気投票、キャラ投票、投票企画、アンケート投票、デモ版、体験デモ、技術デモ、デモプレイ、デモンストレーション、デモ機、
  トランプゲーム、トランプマジック、トランプ手品、トランプカード、トランプタワー作、宇宙戦争、スター・ウォーズ、
  マウント取付、マウントレーニア、レンズマウント、マウントアダプタ、trump card、trump cards、star wars、god of war、
  世界大戦争ゲーム、ロシアンブルー、ロシアンルーレット、ロシアンティー`;

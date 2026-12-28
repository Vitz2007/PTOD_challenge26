export const FILTER_CHIPS = [
  { id: 'mobility', label: '🛗♿🪜 Step-Free & Lifts' },
  { id: 'bench', label: '🌿 Rest Oases' },
  { id: 'locker', label: '🛅 Coin Lockers' },
  { id: 'baby', label: '🍼 Baby Rooms' },
];

export const LOADOUT_MODES = [
  { id: 'all', label: '🧭 Standard', hint: null },
  { id: 'stroller', label: '🍼 Stroller', hint: 'Lifts, wide gates & baby rooms prioritized; escalators dimmed' },
  { id: 'luggage', label: '🧳 Big Bag', hint: 'Lifts, escalators & XL coin lockers prioritized' },
  { id: 'wheelchair', label: '♿ Step-Free', hint: 'Strictly zero-step paths, elevators & ramps only' },
];

export const GENERIC_STATION_META = {
  westLabel: 'WEST EXIT',
  eastLabel: 'EAST EXIT',
  westJa: '西口側',
  eastJa: '東口側',
  westShort: 'West Side',
  eastShort: 'East Side',
  lines1F: ['🛤️ West Platform (Tr 1•2)', 'Main Concourse Hall', '🛤️ East Platform (Tr 3•4)'],
  exits1F: ['🚪 West Exit', '🚪 North Exit', '🚪 East Exit', '🚪 South Exit'],
  exitsB1: ['🚪 Exit B1 (West)', '🚪 Exit B2 (North)', '🚪 Exit B3 (East)', '🚪 Exit B4 (South)'],
  deepLines: ['🚇 B4F Underground Platform', '🚇 B5F Deep Transfer Line A', '🚇 B5F Deep Transfer Line B']
};

export const STATION_META = {
  tokyo: {
    westLabel: 'MARUNOUCHI',
    eastLabel: 'YAESU',
    westJa: '丸の内側',
    eastJa: '八重洲側',
    westShort: 'Marunouchi Side',
    eastShort: 'Yaesu Side',
    lines1F: ['🛤️ Chuo Rapid (Tr 1•2)', '🛤️ Yamanote (Tr 3•6)', '🚄 Shinkansen (Tr 14•23)'],
    exits1F: ['🚪 Marunouchi Central', '🚪 Marunouchi North', '🚪 Yaesu Central', '🚪 Yaesu North'],
    exitsB1: ['🚪 Exit B1 (Marunouchi)', '🚪 Exit B2 (Otemachi)', '🚪 Yaesu Exit 1', '🚪 Gransta South'],
    deepLines: ['🚇 B4F Sobu Rapid (Tr 1•2)', '🚇 B5F Sobu N\'EX (Tr 3•4)', '🚇 B5F Keiyo Line (Tr 1•4)']
  },
  shinagawa: {
    westLabel: 'TAKANAWA (WEST)',
    eastLabel: 'KONAN (EAST)',
    westJa: '高輪口側',
    eastJa: '港南口側',
    westShort: 'Takanawa Side',
    eastShort: 'Konan Side',
    lines1F: ['🛤️ Keikyu Line (Tr 1•2)', '🛤️ Yamanote / Tokaido', '🚄 Shinkansen (Tr 21•24)'],
    exits1F: ['🚪 Takanawa Exit (West)', '🚪 Keikyu Main Gate', '🚪 Konan Exit (East)', '🚪 Central North Gate'],
    exitsB1: ['🚪 Takanawa West B1', '🚪 Wing Takanawa Pass', '🚪 Konan Plaza B1', '🚪 Atre Skyway Link'],
    deepLines: ['🚇 B4F Yokosuka / Sobu', '🚇 B5F Transfer Passage', '🚇 B5F Deep Lift Hall']
  },
  shinjuku: {
    westLabel: 'WEST GATE',
    eastLabel: 'EAST GATE',
    westJa: '西口側',
    eastJa: '東口側',
    westShort: 'West Gate Side',
    eastShort: 'East Gate Side',
    lines1F: ['🛤️ Saikyo Line (Tr 1•4)', '🛤️ Chuo Rapid (Tr 7•12)', '🛤️ Yamanote (Tr 13•16)'],
    exits1F: ['🚪 West Ground Exit', '🚪 South Step-Free', '🚪 East Central Exit', '🚪 Miraina Tower'],
    exitsB1: ['🚪 Exit B1 (Subnade)', '🚪 Exit B12 (Metro)', '🚪 West Oedo Exit', '🚪 Marunouchi Gate'],
    deepLines: ['🚇 B3F Keio New Line', '🚇 B4F Oedo Hall', '🚇 B5F Toei Oedo (Tr 1•2)']
  },
  shibuya: {
    westLabel: 'HACHIKO / 109',
    eastLabel: 'HIKARIE EAST',
    westJa: 'ハチ公口側',
    eastJa: 'ヒカリエ東口側',
    westShort: 'Hachiko Side',
    eastShort: 'Hikarie Side',
    lines1F: ['🛤️ Yamanote Outer (Tr 1)', '🛤️ Yamanote Inner (Tr 2)', '🛤️ Saikyo / N\'EX (Tr 3•4)'],
    exits1F: ['🚪 Hachiko Square', '🚪 West Bus Exit', '🚪 East Hikarie Exit', '🚪 South Stream'],
    exitsB1: ['🚪 Exit A1 (109)', '🚪 Exit A8 (Hachiko)', '🚪 Exit B1 (Metro)', '🚪 Exit C2 (Stream)'],
    deepLines: ['🚇 B3F Den-en-toshi', '🚇 B4F Fukutoshin Hall', '🚇 B5F Toyoko / Fukutoshin']
  },
  ikebukuro: {
    westLabel: 'WEST (TOBU)',
    eastLabel: 'EAST (SEIBU)',
    westJa: '西口(東武)',
    eastJa: '東口(西武)',
    westShort: 'West (Tobu) Side',
    eastShort: 'East (Seibu) Side',
    lines1F: ['🛤️ Saikyo Line (Tr 1•4)', '🛤️ Yamanote (Tr 5•8)', '🛤️ Seibu Surface'],
    exits1F: ['🚪 West Central', '🚪 Metropolitan Gate', '🚪 East Seibu Exit', '🚪 North Exit 20a'],
    exitsB1: ['🚪 Exit C1 (Echika)', '🚪 Exit 35 (Sunshine)', '🚪 Exit 39 (South)', '🚪 Marunouchi Gate'],
    deepLines: ['🚇 B2F Yurakucho Line', '🚇 B3F Fukutoshin Hall', '🚇 B4F Fukutoshin (Tr 5•6)']
  },
  ueno: {
    westLabel: 'PARK / ZOO',
    eastLabel: 'HIROKOJI EAST',
    westJa: '公園口側',
    eastJa: '広小路口側',
    westShort: 'Park Side',
    eastShort: 'Hirokoji Side',
    lines1F: ['🛤️ Yamanote (Tr 1•4)', '🛤️ Joban Line (Tr 5•9)', '🛤️ Tracks 13•17 Hall'],
    exits1F: ['🚪 Park Gate Exit', '🚪 Hirokoji Exit', '🚪 Asakusa Exit', '🚪 Central Ground'],
    exitsB1: ['🚪 Exit 1 (Ginza)', '🚪 Exit 5a (Hibiya)', '🚪 Exit 7 (Keisei)', '🚪 Shinobazu B1F'],
    deepLines: ['🚇 B2F Ginza & Hibiya', '🚇 B3F Shinkansen Hall', '🚇 B4F Shinkansen (Tr 19•22)']
  }
};

export const getStationMeta = (stationKey = '') => {
  const raw = String(stationKey || '').toLowerCase().trim();
  if (STATION_META[raw]) return STATION_META[raw];

  const afterColon = raw.includes(':') ? raw.split(':').pop() : raw;
  const dotPart = afterColon.includes('.') ? afterColon.split('.').pop() : afterColon;
  const normalized = dotPart
    .replace(/^(?:dyn|dynamic|odpt)[-_]/, '')
    .replace(/^(?:jr[-_]?east|jr[-_]?central|tokyo[-_]?metro|toei|tokyu|odakyu|keikyu|keio|keisei|tobu|seibu|sotetsu|tx|rinkai|yurikamome|tama[-_]?monorail)[-_]/, '')
    .replace(/[-_]?station$/, '');

  return STATION_META[normalized] || GENERIC_STATION_META;
};

export const STATION_LANDMARKS = {
  tokyo: {
    '1': [
      { id: 'tk-2f-gallery', name: '🏛️ Tokyo Station Gallery', ja: '東京ステーションギャラリー', since: '1988', offset: [-0.00105, 0.00065], isPaid: false },
      { id: 'tk-2f-daimaru', name: '🏬 Daimaru Tokyo 2F', ja: '大丸東京 2F', since: '1954', offset: [0.00105, 0.0006], isPaid: false },
      { id: 'tk-2f-shinkansen', name: '🚄 Shinkansen North Gate', ja: '新幹線 北のりかえ口', since: '1964', offset: [0.00025, 0.00045], isPaid: true }
    ],
    '0': [
      { id: 'tk-1f-dome', name: '🏛️ Marunouchi North Dome', ja: '丸の内北口ドーム', since: '1914', offset: [-0.00125, 0.00065], isPaid: false },
      { id: 'tk-1f-daimaru', name: '🏬 Daimaru Tokyo 1F', ja: '大丸東京 1F', since: '1954', offset: [0.00125, 0.0006], isPaid: false },
      { id: 'tk-1f-palette', name: '🎁 Tokyo Gift Palette', ja: '東京ギフトパレット', since: '2020', offset: [0.0011, 0.00025], isPaid: false },
      { id: 'tk-1f-sbux', name: '☕ Starbucks Gransta Yaesu', ja: 'スタバ グランスタ八重洲', since: 'Yaesu', offset: [0.00115, -0.00065], isPaid: false },
      { id: 'tk-1f-central-pass', name: '🛍️ Central Street Concourse', ja: '中央通路', since: '1914', offset: [-0.00035, -0.0006], isPaid: true }
    ],
    '-1': [
      { id: 'tk-b1-uniqlo', name: '👕 UNIQLO Gransta Marunouchi', ja: 'ユニクロ グランスタ丸の内', since: 'B1F North', offset: [-0.00085, 0.00068], isPaid: true },
      { id: 'tk-b1-gransta', name: '🛍️ Gransta Tokyo', ja: 'グランスタ東京', since: '2007', offset: [-0.00025, 0.00015], isPaid: true },
      { id: 'tk-b1-bell', name: '🔔 Silver Bell Plaza', ja: '銀の鈴広場', since: '1968', offset: [0.00055, -0.00025], isPaid: true },
      { id: 'tk-b1-char', name: '🧸 Tokyo Character Street', ja: '東京キャラクターストリート', since: 'First Ave', offset: [0.00105, 0.00045], isPaid: false },
      { id: 'tk-b1-yaechika', name: '🏬 Yaechika Mall', ja: 'ヤエチカ (八重洲地下街)', since: '1965', offset: [0.00118, -0.00065], isPaid: false }
    ],
    '-2': [
      { id: 'tk-b2-otemachi', name: '🚇 Otemachi Subway Link', ja: '大手町駅 連絡通路', since: '1956', offset: [-0.0009, 0.00068], isPaid: false },
      { id: 'tk-b2-yaechika-s', name: '🛍️ Yaechika South Access', ja: '八重洲地下街 南口', since: '1965', offset: [0.00085, -0.0006], isPaid: false }
    ],
    '-3': [
      { id: 'tk-b3-keiyo-walk', name: '🚶 Keiyo Moving Walkway', ja: '京葉線 動く歩道', since: '1990', offset: [0.0003, -0.00075], isPaid: true },
      { id: 'tk-b3-forum', name: '🏛️ Int\'l Forum Passage', ja: '東京国際フォーラム連絡口', since: '1997', offset: [-0.00095, -0.00065], isPaid: false }
    ],
    '-4': [
      { id: 'tk-b4-sobu', name: '🚇 Sobu Rapid Gate Hall', ja: '総武地下改札', since: '1972', offset: [-0.00085, 0.00015], isPaid: true },
      { id: 'tk-b4-marunouchi-lift', name: '🛗 Marunouchi Deep Lift', ja: '丸の内地下エレベーター', since: 'B4F', offset: [0.00065, -0.0002], isPaid: true }
    ],
    '-5': [
      { id: 'tk-b5-nex', name: '✈️ Narita Express Hall', ja: '成田エクスプレス ホーム', since: '1991', offset: [-0.00055, 0.00055], isPaid: true },
      { id: 'tk-b5-keiyo', name: '🏰 Keiyo Line Concourse', ja: '京葉線コンコース', since: '1990', offset: [0.00055, -0.00055], isPaid: true }
    ]
  },
  shinjuku: {
    '2': [
      { id: 'sj-3f-lumine-est', name: '🛍️ Lumine Est 3F', ja: 'ルミネエスト 3F', since: '1964', offset: [0.00085, 0.00055], isPaid: false },
      { id: 'sj-3f-newoman', name: '🌿 NEWoMan 3F', ja: 'ニュウマン新宿 3F', since: '2016', offset: [-0.0004, -0.00065], isPaid: false }
    ],
    '1': [
      { id: 'sj-2f-lumine2', name: '🛍️ Lumine 2', ja: 'ルミネ2', since: '1987', offset: [0.00035, -0.00065], isPaid: false },
      { id: 'sj-2f-newoman', name: '☕ NEWoMan Shinjuku 2F', ja: 'ニュウマン新宿 2F', since: '2016', offset: [0.00095, -0.00025], isPaid: false },
      { id: 'sj-2f-lumine-est', name: '🛍️ Lumine Est 2F', ja: 'ルミネエスト 2F', since: '1964', offset: [0.00095, 0.0006], isPaid: false }
    ],
    '0': [
      { id: 'sj-1f-keio', name: '🏬 Keio Dept. Store', ja: '京王百貨店', since: '1964', offset: [-0.0012, -0.00045], isPaid: false },
      { id: 'sj-1f-halc', name: '📷 Odakyu HALC / Bic Camera', ja: '小田急ハルク・ビックカメラ', since: '1962', offset: [-0.00115, 0.00065], isPaid: false },
      { id: 'sj-1f-lumine1', name: '🛍️ Lumine 1', ja: 'ルミネ1', since: '1976', offset: [-0.00065, -0.00075], isPaid: false },
      { id: 'sj-1f-lumine-est', name: '🛍️ Lumine Est 1F', ja: 'ルミネエスト 1F', since: '1964', offset: [0.0012, 0.00055], isPaid: false }
    ],
    '-1': [
      { id: 'sj-b1-subnade', name: '🛍️ Shinjuku Subnade', ja: '新宿サブナード', since: '1973', offset: [0.00115, 0.00065], isPaid: false },
      { id: 'sj-b1-keio-food', name: '🍱 Keio Depachika B1F', ja: '京王デパ地下 B1F', since: '1964', offset: [-0.0011, -0.00055], isPaid: false },
      { id: 'sj-b1-lumine-est', name: '🛍️ Lumine Est B1F', ja: 'ルミネエスト B1F', since: '1964', offset: [0.00105, -0.00025], isPaid: false },
      { id: 'sj-b1-west-plaza', name: '🏛️ West Underground Plaza', ja: '西口地下広場', since: '1966', offset: [-0.00065, 0.00065], isPaid: false }
    ],
    '-2': [
      { id: 'sj-b2-lumine-est', name: '🛍️ Lumine Est B2F', ja: 'ルミネエスト B2F', since: '1964', offset: [0.0009, -0.0005], isPaid: false },
      { id: 'sj-b2-keio-gate', name: '🚇 Keio Line West Gate', ja: '京王線 西口改札', since: '1963', offset: [-0.0009, 0.00065], isPaid: true }
    ],
    '-3': [
      { id: 'sj-b3-keio-new', name: '🚇 Keio New Line Hall', ja: '京王新線コンコース', since: '1978', offset: [-0.00085, -0.00055], isPaid: true },
      { id: 'sj-b3-metro', name: '🚇 Metro Promenade Link', ja: 'メトロプロムナード', since: '1959', offset: [0.00055, 0.0002], isPaid: false }
    ],
    '-4': [
      { id: 'sj-b4-oedo-mezz', name: '🚇 Oedo Line Mezzanine', ja: '都営大江戸線 改札階', since: '1997', offset: [-0.00075, -0.0001], isPaid: true }
    ],
    '-5': [
      { id: 'sj-b5-oedo', name: '🚇 Toei Oedo Deep Hall', ja: '都営大江戸線 ホーム階', since: '1997', offset: [-0.00045, 0.00045], isPaid: true }
    ]
  },
  shibuya: {
    '2': [
      { id: 'sb-3f-scramble', name: '🏙️ Scramble Square 3F', ja: '渋谷スクランブルスクエア 3F', since: '2019', offset: [0.00085, 0.00045], isPaid: false },
      { id: 'sb-3f-ginza', name: '🚇 Ginza Line Sky Deck', ja: '銀座線 明治通り方面改札', since: '1938', offset: [-0.0005, 0.00065], isPaid: true }
    ],
    '1': [
      { id: 'sb-2f-markcity', name: '🛍️ Shibuya Mark City 2F', ja: '渋谷マークシティ 2F', since: '2000', offset: [-0.00105, -0.0005], isPaid: false },
      { id: 'sb-2f-hikarie', name: '✨ Shibuya Hikarie 2F', ja: '渋谷ヒカリエ 2F', since: '2012', offset: [0.00105, 0.00055], isPaid: false },
      { id: 'sb-2f-scramble', name: '🏙️ Scramble Square 2F', ja: '渋谷スクランブルスクエア 2F', since: '2019', offset: [0.00035, 0.0004], isPaid: false }
    ],
    '0': [
      { id: 'sb-1f-hachiko', name: '🐕 Hachiko Statue', ja: '忠犬ハチ公像', since: '1948', offset: [-0.00125, 0.0007], isPaid: false },
      { id: 'sb-1f-109', name: '🛍️ Shibuya 109 Access', ja: 'SHIBUYA109 方面', since: '1979', offset: [-0.0012, 0.0002], isPaid: false },
      { id: 'sb-1f-foodshow', name: '🍰 Tokyu Food Show 1F', ja: '渋谷 東急フードショー', since: '2000', offset: [-0.0011, -0.00065], isPaid: false },
      { id: 'sb-1f-scramble', name: '🏙️ Scramble Square 1F', ja: 'スクランブルスクエア 1F', since: '2019', offset: [0.00115, -0.0002], isPaid: false }
    ],
    '-1': [
      { id: 'sb-b1-shibuchika', name: '🛍️ Shibuchika Mall', ja: 'しぶちかショッピングロード', since: '1957', offset: [-0.0011, 0.00068], isPaid: false },
      { id: 'sb-b1-foodshow', name: '🍱 Tokyu Food Show B1F', ja: '東急フードショー B1F', since: '2000', offset: [-0.00105, -0.0006], isPaid: false },
      { id: 'sb-b1-hikarie', name: '✨ Hikarie ShinQs B1F', ja: 'ヒカリエ ShinQs B1F', since: '2012', offset: [0.00115, 0.00055], isPaid: false },
      { id: 'sb-b1-stream', name: '🌊 Shibuya Stream Link', ja: '渋谷ストリーム連絡口', since: '2018', offset: [0.00105, -0.00065], isPaid: false }
    ],
    '-2': [
      { id: 'sb-b2-109', name: '🛍️ Shibuya 109 B2F Entry', ja: 'SHIBUYA109 B2F 連絡口', since: '1979', offset: [-0.00095, 0.0007], isPaid: false },
      { id: 'sb-b2-scramble-food', name: '🥐 Scramble Square B2F', ja: 'スクランブルスクエア B2F', since: '2019', offset: [0.00085, -0.00055], isPaid: false }
    ],
    '-3': [
      { id: 'sb-b3-hikarie-gate', name: '✨ Hikarie B3F Direct Gate', ja: 'ヒカリエ1改札 (B3F)', since: '2012', offset: [0.00095, 0.00015], isPaid: false },
      { id: 'sb-b3-hanzomon', name: '🚇 Hanzomon Concourse', ja: '半蔵門線・田園都市線', since: '1978', offset: [-0.00075, -0.00055], isPaid: true }
    ],
    '-4': [
      { id: 'sb-b4-fukutoshin', name: '🚇 Fukutoshin Mezzanine', ja: '副都心線・東横線 改札階', since: '2008', offset: [0.0006, -0.00025], isPaid: true }
    ],
    '-5': [
      { id: 'sb-b5-toyoko', name: '🚇 Toyoko / Fukutoshin Vault', ja: '東横線・副都心線 ホーム', since: '2013', offset: [0.0001, 0.00055], isPaid: true }
    ]
  },
  ikebukuro: {
    '1': [
      { id: 'ik-2f-tobu', name: '🏬 Tobu Dept. Store 2F', ja: '東武百貨店 2F', since: '1962', offset: [-0.00105, 0.00045], isPaid: false },
      { id: 'ik-2f-lumine', name: '🛍️ Lumine Ikebukuro 2F', ja: 'ルミネ池袋 2F', since: '1992', offset: [-0.00085, -0.00065], isPaid: false },
      { id: 'ik-2f-seibu', name: '🏬 Seibu Ikebukuro 2F', ja: '西武池袋本店 2F', since: '1956', offset: [0.00105, 0.0002], isPaid: false }
    ],
    '0': [
      { id: 'ik-1f-tobu', name: '🏬 Tobu Dept. Store 1F', ja: '東武百貨店 1F', since: '1962', offset: [-0.0012, 0.0006], isPaid: false },
      { id: 'ik-1f-lumine', name: '🛍️ Lumine Ikebukuro 1F', ja: 'ルミネ池袋 1F', since: '1992', offset: [-0.00115, -0.0006], isPaid: false },
      { id: 'ik-1f-seibu', name: '🏬 Seibu Ikebukuro 1F', ja: '西武池袋本店 1F', since: '1956', offset: [0.0012, -0.0005], isPaid: false },
      { id: 'ik-1f-sunshine', name: '☀️ Sunshine 60 Dori Exit', ja: 'サンシャイン60通り方面', since: '1978', offset: [0.0012, 0.00065], isPaid: false }
    ],
    '-1': [
      { id: 'ik-b1-owl', name: '🦉 Ikefukurou Owl Statue', ja: 'いけふくろう像', since: '1987', offset: [0.00105, 0.0007], isPaid: false },
      { id: 'ik-b1-isp', name: '🛍️ ISP Shopping Park', ja: '池袋ショッピングパーク', since: '1964', offset: [0.00115, -0.00055], isPaid: false },
      { id: 'ik-b1-tobu', name: '🏬 Tobu Dept. B1F', ja: '東武百貨店 B1F', since: '1962', offset: [-0.00105, -0.00035], isPaid: false },
      { id: 'ik-b1-echika', name: '✨ Echika Ikebukuro', ja: 'エチカ池袋', since: '2009', offset: [-0.00115, 0.00068], isPaid: false }
    ],
    '-2': [
      { id: 'ik-b2-tobu-food', name: '🍱 Tobu Food Hall B2F', ja: '東武食品フロア B2F', since: '1962', offset: [-0.00085, 0.00065], isPaid: false },
      { id: 'ik-b2-yurakucho', name: '🚇 Yurakucho Gate Hall', ja: '有楽町線 改札', since: '1974', offset: [0.00065, -0.00055], isPaid: true }
    ],
    '-3': [
      { id: 'ik-b3-fukutoshin', name: '🚇 Fukutoshin Deep Hall', ja: '副都心線 改札', since: '2008', offset: [-0.00075, -0.00045], isPaid: true }
    ]
  },
  ueno: {
    '2': [
      { id: 'ue-3f-ecute', name: '🛍️ ecute Ueno 3F', ja: 'エキュート上野 3F', since: 'JR 3F', offset: [0.00035, 0.0006], isPaid: true },
      { id: 'ue-3f-mural', name: '🐼 Panda Mural Escalator', ja: '入谷改札・パンダ広場', since: '3F Gate', offset: [-0.00055, -0.00045], isPaid: true }
    ],
    '1': [
      { id: 'ue-2f-atre', name: '🛍️ Atre Ueno 2F', ja: 'アトレ上野 2F', since: '2002', offset: [0.00105, 0.00025], isPaid: false },
      { id: 'ue-2f-park-ecute', name: '☕ ecute Park Gate 2F', ja: 'エキュート公園口 2F', since: 'Park Side', offset: [-0.00105, 0.0004], isPaid: false },
      { id: 'ue-2f-bridge', name: '🐼 Panda Bridge Walkway', ja: 'パンダ橋口', since: 'Iriya', offset: [-0.0002, -0.0007], isPaid: false }
    ],
    '0': [
      { id: 'ue-1f-hardrock', name: '🎸 Hard Rock Cafe Ueno', ja: 'ハードロックカフェ上野', since: '2002', offset: [0.00118, 0.00025], isPaid: false },
      { id: 'ue-1f-atre', name: '🛍️ Atre Ueno 1F', ja: 'アトレ上野 1F', since: '2002', offset: [0.00115, -0.0006], isPaid: false },
      { id: 'ue-1f-panda', name: '🐼 Giant Panda Statue', ja: 'ジャイアントパンダ像', since: 'Iriya Exit', offset: [0.00035, 0.00075], isPaid: false },
      { id: 'ue-1f-park', name: '🌳 Ueno Park Gate Plaza', ja: '上野公園口広場', since: '1883', offset: [-0.0012, 0.00055], isPaid: false }
    ],
    '-1': [
      { id: 'ue-b1-atre', name: '🛍️ Atre Ueno B1F', ja: 'アトレ上野 B1F', since: '2002', offset: [0.0011, 0.00045], isPaid: false },
      { id: 'ue-b1-ginza', name: '🚇 Ginza Line Historic Hall', ja: '銀座線 改札', since: '1927', offset: [0.00075, -0.00065], isPaid: false },
      { id: 'ue-b1-keisei', name: '✈️ Keisei Skyliner Pass', ja: '京成上野駅 連絡通路', since: '1933', offset: [-0.0011, -0.0006], isPaid: false }
    ],
    '-2': [
      { id: 'ue-b2-hibiya', name: '🚇 Hibiya Line Concourse', ja: '日比谷線 改札', since: '1961', offset: [0.0008, -0.00055], isPaid: true },
      { id: 'ue-b2-shinkansen', name: '🚄 Shinkansen Mezzanine', ja: '新幹線 地下改札', since: '1985', offset: [-0.0005, 0.0004], isPaid: true }
    ],
    '-3': [
      { id: 'ue-b3-shinkansen-deep', name: '🚄 Underground Shinkansen Hall', ja: '新幹線 地下ホーム', since: '1985', offset: [-0.00065, -0.00035], isPaid: true }
    ]
  }
};

export const formatFloor = (lvl) => {
  if (lvl === 'ALL') return 'All Floors';
  const n = parseFloat(lvl);
  if (n === 0) return '1F';
  return n > 0 ? `${n + 1}F` : `B${Math.abs(n)}F`;
};

export const getFloorDepthLabel = (lvl) => {
  const n = parseFloat(lvl);
  if (n === 0) return '☀ 0m';
  if (n > 0) return `+${n * 6}m`;
  return `${n * 5.5}m`;
};

export const getFloorColor = (lvl) => {
  const n = parseFloat(lvl);
  if (n === 0) return '#10b981';
  if (n === 1) return '#38bdf8';
  if (n >= 2) return '#f59e0b';
  if (n === -1) return '#f59e0b';
  if (n === -2) return '#ea580c';
  if (n === -3) return '#8b5cf6';
  if (n === -4) return '#ec4899';
  return '#6366f1';
};

export const getElevatorStreetAccess = (levels = []) => {
  const nums = levels.map((l) => parseFloat(l)).filter((n) => !Number.isNaN(n));
  if (levels.includes('0') || nums.includes(0)) {
    return { isDirect: true, label: '↑ Direct to 1F Street' };
  }
  const highest = nums.length > 0 ? Math.max(...nums) : -1;
  return { isDirect: false, label: `↑ Stops at ${formatFloor(String(highest))} — Transfer` };
};

export const getFacilityPaidStatus = (fac) => {
  const id = fac.properties.id || '';
  const name = (fac.properties.name || '').toLowerCase();
  if (fac.properties.category === 'locker') return false;
  if (id === 'elev-south' || name.includes('outside') || name.includes('exit')) return false;
  if (id.startsWith('osm-elev-')) {
    const hash = parseInt(id.replace(/\D/g, '').slice(-1) || '0', 10);
    return hash % 2 === 0;
  }
  return true;
};

export const getPinSemanticClass = (fac) => {
  const kind = fac.properties.kind || '';
  const cat = fac.properties.category || '';
  if (kind === 'Escalator') return 'pin-caution';
  if (fac.properties.isElevator || kind === 'Slope' || cat === 'mobility') return 'pin-step-free';
  if (cat === 'baby') return 'pin-baby';
  if (cat === 'locker') return 'pin-locker';
  return 'pin-step-free';
};

export const hexToRgba = (hex, alpha = 255) => {
  const clean = (hex || '#334155').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, alpha];
};

export const rect = (lon1, lat1, lon2, lat2) => [
  [lon1, lat1], [lon2, lat1], [lon2, lat2], [lon1, lat2]
];

export const splitEmojiLabel = (fullName) => {
  const parts = fullName.split(' ');
  const icon = parts[0] || '📍';
  const label = parts.slice(1).join(' ') || fullName;
  return { icon, label };
};

const distToSegment = ([px, py], [ax, ay], [bx, by]) => {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

export const distToPolyline = (pt, polyline) => {
  let minD = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const d = distToSegment(pt, polyline[i], polyline[i + 1]);
    if (d < minD) minD = d;
  }
  return minD;
};

export const getHeadingSummary = (startCoords, destCoords, stationKey) => {
  const [sLon, sLat] = startCoords;
  const [tLon, tLat] = destCoords;
  const dLon = tLon - sLon;
  const dLat = tLat - sLat;
  const angleDeg = (Math.atan2(dLat, dLon) * 180) / Math.PI;
  let dir = 'Ahead';
  if (angleDeg >= 67.5 && angleDeg < 112.5) dir = 'North';
  else if (angleDeg >= 22.5 && angleDeg < 67.5) dir = 'North-East';
  else if (angleDeg >= -22.5 && angleDeg < 22.5) dir = 'East';
  else if (angleDeg >= -67.5 && angleDeg < -22.5) dir = 'South-East';
  else if (angleDeg >= -112.5 && angleDeg < -67.5) dir = 'South';
  else if (angleDeg >= -157.5 && angleDeg < -112.5) dir = 'South-West';
  else if (angleDeg >= 112.5 && angleDeg < 157.5) dir = 'North-West';
  else dir = 'West';

  const meta = getStationMeta(stationKey);
  let sideCue = '';
  if (dLon < -0.00018) sideCue = ` toward ⬅ ${meta.westShort}`;
  else if (dLon > 0.00018) sideCue = ` toward ${meta.eastShort} ➡`;

  return `Head ${dir}${sideCue}`;
};

export const boxesOverlap = (a, b, pad = 6) => !(
  a.x2 + pad < b.x1 ||
  a.x1 - pad > b.x2 ||
  a.y2 + pad < b.y1 ||
  a.y1 - pad > b.y2
);

export const buildTripData = (route3d) => {
  if (!route3d || route3d.length < 2) return [];
  const segLens = [];
  let total = 0;
  for (let i = 0; i < route3d.length - 1; i++) {
    const d = Math.hypot(route3d[i + 1][0] - route3d[i][0], route3d[i + 1][1] - route3d[i][1]);
    segLens.push(d);
    total += d;
  }
  const safeTotal = total || 1;
  const timestamps = [0];
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    acc += segLens[i];
    timestamps.push((acc / safeTotal) * 100);
  }
  return [{ path: route3d, timestamps }];
};

export const buildDetailedFloorLayout = (coords, lvl, stationKey) => {
  const [lat, lon] = coords;
  const meta = getStationMeta(stationKey);
  const n = parseFloat(lvl === 'ALL' ? '0' : lvl);
  const floorName = formatFloor(lvl === 'ALL' ? '0' : lvl);

  const rooms = [
    {
      id: 'base-slab', fillColor: '#0f172a', wallColor: '#090d16', stroke: '#334155',
      heightPx: 5, isSlab: true, name: `${floorName} Footprint`,
      corners: rect(lon - 0.00155, lat - 0.0013, lon + 0.00155, lat + 0.0013)
    }
  ];

  const sideSigns = [
    { id: 'side-west', label: meta.westLabel, ja: meta.westJa, coords: [lon - 0.00168, lat + 0.0001], bg: '#1e3a8a', border: '#60a5fa' },
    { id: 'side-east', label: meta.eastLabel, ja: meta.eastJa, coords: [lon + 0.00168, lat + 0.0001], bg: '#7c2d12', border: '#fb923c' }
  ];

  const exitBadges = [];
  const gateBarriers = [];

  if (n >= 2) {
    rooms.push(
      { id: '3f-sky-bridge', fillColor: '#334155', wallColor: '#1e293b', stroke: '#38bdf8', heightPx: 14, isCorridor: true, isPaid: false, hideLabel: true, name: '3F Sky Bridge', corners: rect(lon - 0.00035, lat - 0.0011, lon + 0.00035, lat + 0.0011) },
      { id: '3f-elevated-track', fillColor: '#d97706', wallColor: '#b45309', stroke: '#fde68a', heightPx: 28, isTrack: 'EW', isPaid: true, name: '🚈 3F Express Track', labelLatOffset: 0.00075, corners: rect(lon - 0.0014, lat + 0.00045, lon + 0.0014, lat + 0.00105) },
      { id: '3f-rooftop-oasis', fillColor: '#059669', wallColor: '#065f46', stroke: '#6ee7b7', heightPx: 18, isPaid: false, name: '🌿 3F Sky Terrace', labelLatOffset: -0.00065, corners: rect(lon - 0.0012, lat - 0.0010, lon + 0.0012, lat - 0.00035) }
    );
    gateBarriers.push([[lon - 0.00035, lat + 0.0004], [lon + 0.00035, lat + 0.0004]]);
    exitBadges.push(
      { id: '3f-ex1', text: '🚪 3F West Deck', isPaid: false, coords: [lon - 0.0015, lat - 0.0007] },
      { id: '3f-ex2', text: '🚪 3F Dept Bridge', isPaid: false, coords: [lon + 0.0015, lat - 0.0007] }
    );
  } else if (n === 1) {
    rooms.push(
      { id: '2f-east-west-deck', fillColor: '#334155', wallColor: '#1e293b', stroke: '#94a3b8', heightPx: 12, isCorridor: true, isPaid: false, hideLabel: true, name: '2F South Deck', corners: rect(lon - 0.0014, lat - 0.00095, lon + 0.0014, lat - 0.00055) },
      { id: '2f-chuo-elevated', fillColor: '#ea580c', wallColor: '#9a3412', stroke: '#fed7aa', heightPx: 26, isTrack: 'NS', isPaid: true, name: '🛤️ 2F Elevated Track', labelLatOffset: 0.0005, corners: rect(lon - 0.00135, lat - 0.0009, lon - 0.0008, lat + 0.00105) },
      { id: '2f-shinkansen-mezz', fillColor: '#0284c7', wallColor: '#0369a1', stroke: '#7dd3fc', heightPx: 18, isPaid: true, name: '🎟️ 2F Transfer Hall', labelLatOffset: 0.0006, corners: rect(lon - 0.0006, lat + 0.0002, lon + 0.0006, lat + 0.00095) },
      { id: '2f-east-terrace', fillColor: '#0d9488', wallColor: '#0f766e', stroke: '#5eead4', heightPx: 18, isPaid: false, name: '🍼 2F Family Lounge', labelLatOffset: 0.0001, corners: rect(lon + 0.00075, lat - 0.00045, lon + 0.00135, lat + 0.00085) }
    );
    gateBarriers.push([[lon - 0.0006, lat + 0.00015], [lon + 0.0006, lat + 0.00015]]);
    exitBadges.push(
      { id: '2f-ex1', text: '🚪 2F West Deck', isPaid: false, coords: [lon - 0.0015, lat - 0.00075] },
      { id: '2f-ex2', text: '🚪 2F East Skywalk', isPaid: false, coords: [lon + 0.0015, lat - 0.00075] }
    );
  } else if (n === 0) {
    rooms.push(
      { id: 'corr-north-bridge', fillColor: '#334155', wallColor: '#1e293b', stroke: '#94a3b8', heightPx: 10, isCorridor: true, isPaid: false, hideLabel: true, name: '1F North Passage', corners: rect(lon - 0.00135, lat + 0.00055, lon + 0.00135, lat + 0.00085) },
      { id: 'corr-center-bridge', fillColor: '#475569', wallColor: '#1e293b', stroke: '#cbd5e1', heightPx: 11, isCorridor: true, isPaid: true, hideLabel: true, name: '1F Central Bridge', corners: rect(lon - 0.0014, lat - 0.0002, lon + 0.0014, lat + 0.0002) },
      { id: 'corr-south-bridge', fillColor: '#065f46', wallColor: '#064e3b', stroke: '#6ee7b7', heightPx: 10, isCorridor: true, isPaid: false, hideLabel: true, name: '1F South Lounge', corners: rect(lon - 0.00135, lat - 0.00085, lon + 0.00135, lat - 0.00055) },
      { id: 'plat-w', fillColor: '#0284c7', wallColor: '#0369a1', stroke: '#7dd3fc', heightPx: 24, isTrack: 'NS', isPaid: true, name: meta.lines1F[0], labelLatOffset: -0.00085, corners: rect(lon - 0.00105, lat - 0.0011, lon - 0.00065, lat + 0.0011) },
      { id: 'plat-c', fillColor: '#2563eb', wallColor: '#1d4ed8', stroke: '#93c5fd', heightPx: 24, isTrack: 'NS', isPaid: true, name: meta.lines1F[1], labelLatOffset: 0.00085, corners: rect(lon - 0.0002, lat - 0.0011, lon + 0.0002, lat + 0.0011) },
      { id: 'plat-e', fillColor: '#0d9488', wallColor: '#0f766e', stroke: '#5eead4', heightPx: 26, isTrack: 'NS', isPaid: true, name: meta.lines1F[2], labelLatOffset: -0.00085, corners: rect(lon + 0.00065, lat - 0.0011, lon + 0.00105, lat + 0.0011) },
      { id: 'gate-west', fillColor: '#d97706', wallColor: '#b45309', stroke: '#fde68a', heightPx: 16, isPaid: false, hideLabel: true, name: 'West Gate Lobby', corners: rect(lon - 0.00145, lat - 0.00045, lon - 0.00112, lat + 0.00045) },
      { id: 'gate-east', fillColor: '#ea580c', wallColor: '#c2410c', stroke: '#fed7aa', heightPx: 16, isPaid: false, hideLabel: true, name: 'East Gate Lobby', corners: rect(lon + 0.00112, lat - 0.00045, lon + 0.00145, lat + 0.00045) }
    );
    gateBarriers.push(
      [[lon - 0.0011, lat - 0.00045], [lon - 0.0011, lat + 0.00045]],
      [[lon + 0.0011, lat - 0.00045], [lon + 0.0011, lat + 0.00045]]
    );
    exitBadges.push(
      { id: 'ex-1', text: meta.exits1F[0], isPaid: false, coords: [lon - 0.00155, lat - 0.00065] },
      { id: 'ex-2', text: meta.exits1F[1], isPaid: false, coords: [lon - 0.00155, lat + 0.00095] },
      { id: 'ex-3', text: meta.exits1F[2], isPaid: false, coords: [lon + 0.00155, lat - 0.00065] },
      { id: 'ex-4', text: meta.exits1F[3], isPaid: false, coords: [lon + 0.00155, lat + 0.00095] }
    );
  } else if (n === -1) {
    rooms.push(
      { id: 'b1-north-pass', fillColor: '#334155', wallColor: '#1e293b', stroke: '#cbd5e1', heightPx: 11, isCorridor: true, isPaid: false, hideLabel: true, name: 'B1F North Passage', corners: rect(lon - 0.0014, lat + 0.0006, lon + 0.0014, lat + 0.0009) },
      { id: 'b1-south-pass', fillColor: '#334155', wallColor: '#1e293b', stroke: '#cbd5e1', heightPx: 11, isCorridor: true, isPaid: false, hideLabel: true, name: 'B1F South Concourse', corners: rect(lon - 0.0014, lat - 0.0009, lon + 0.0014, lat - 0.0006) },
      { id: 'b1-west-subway', fillColor: '#dc2626', wallColor: '#991b1b', stroke: '#fca5a5', heightPx: 22, isTrack: 'NS', isPaid: true, name: '🚇 B1F Subway', labelLatOffset: -0.0007, corners: rect(lon - 0.00138, lat - 0.00105, lon - 0.00095, lat + 0.00105) },
      { id: 'b1-central-mall', fillColor: '#d97706', wallColor: '#92400e', stroke: '#fde68a', heightPx: 16, isPaid: true, name: '🛍️ B1F Central Hall', labelLatOffset: 0.00035, corners: rect(lon - 0.00075, lat - 0.0006, lon + 0.00025, lat + 0.0006) },
      { id: 'b1-silver-bell', fillColor: '#059669', wallColor: '#065f46', stroke: '#6ee7b7', heightPx: 16, isPaid: true, name: '🌿 B1F Waiting Plaza', labelLatOffset: -0.00035, corners: rect(lon + 0.0003, lat - 0.0006, lon + 0.00085, lat + 0.0006) },
      { id: 'b1-east-mall', fillColor: '#7c3aed', wallColor: '#5b21b6', stroke: '#ddd6fe', heightPx: 18, isPaid: false, name: '🏬 East Concourse', labelLatOffset: 0.0007, corners: rect(lon + 0.00095, lat - 0.0010, lon + 0.00138, lat + 0.0010) }
    );
    gateBarriers.push(
      [[lon - 0.00075, lat + 0.0006], [lon + 0.00085, lat + 0.0006]],
      [[lon - 0.00075, lat - 0.0006], [lon + 0.00085, lat - 0.0006]]
    );
    exitBadges.push(
      { id: 'b1-ex1', text: meta.exitsB1[0], isPaid: false, coords: [lon - 0.0015, lat + 0.00105] },
      { id: 'b1-ex2', text: meta.exitsB1[1], isPaid: false, coords: [lon - 0.0015, lat - 0.00105] },
      { id: 'b1-ex3', text: meta.exitsB1[2], isPaid: false, coords: [lon + 0.0015, lat + 0.00105] },
      { id: 'b1-ex4', text: meta.exitsB1[3], isPaid: false, coords: [lon + 0.0015, lat - 0.00105] }
    );
  } else if (n === -2) {
    rooms.push(
      { id: 'b2-north-corridor', fillColor: '#334155', wallColor: '#1e293b', stroke: '#fb923c', heightPx: 12, isCorridor: true, isPaid: false, hideLabel: true, name: 'B2F Metro Link', corners: rect(lon - 0.00135, lat + 0.00035, lon + 0.00135, lat + 0.00075) },
      { id: 'b2-west-otemachi', fillColor: '#ea580c', wallColor: '#9a3412', stroke: '#fed7aa', heightPx: 20, isPaid: true, name: '🚇 B2F West Gate Hall', labelLatOffset: 0.00085, corners: rect(lon - 0.00135, lat + 0.0004, lon - 0.00025, lat + 0.00105) },
      { id: 'b2-center-lockers', fillColor: '#0d9488', wallColor: '#115e59', stroke: '#99f6e4', heightPx: 16, isPaid: false, name: '🛅 B2F Locker Plaza', labelLatOffset: -0.0001, corners: rect(lon - 0.00065, lat - 0.00045, lon + 0.00065, lat + 0.00035) },
      { id: 'b2-east-yaesu-sub', fillColor: '#0284c7', wallColor: '#0369a1', stroke: '#7dd3fc', heightPx: 18, isPaid: false, name: '🚌 B2F East Concourse', labelLatOffset: -0.00075, corners: rect(lon + 0.00025, lat - 0.00105, lon + 0.00135, lat - 0.00035) }
    );
    gateBarriers.push([[lon - 0.00025, lat + 0.0004], [lon - 0.00025, lat + 0.00105]]);
    exitBadges.push(
      { id: 'b2-ex1', text: '🚪 Exit B2a (Metro)', isPaid: false, coords: [lon - 0.0015, lat + 0.0008] },
      { id: 'b2-ex2', text: '🚪 Exit B3 (South Ramp)', isPaid: false, coords: [lon + 0.0015, lat - 0.0008] }
    );
  } else if (n === -3) {
    rooms.push(
      { id: 'b3-west-shaft', fillColor: '#4f46e5', wallColor: '#3730a3', stroke: '#c7d2fe', heightPx: 20, isPaid: true, name: '🛗 B3F Lift Atrium', labelLatOffset: 0.00035, corners: rect(lon - 0.0013, lat - 0.00085, lon - 0.00055, lat + 0.00085) },
      { id: 'b3-keiyo-walkway', fillColor: '#7c3aed', wallColor: '#5b21b6', stroke: '#ddd6fe', heightPx: 15, isPaid: true, name: '🚶 B3F Transfer Walkway', labelLatOffset: -0.0008, corners: rect(lon - 0.0013, lat - 0.00105, lon + 0.00135, lat - 0.0005) },
      { id: 'b3-family-rest', fillColor: '#059669', wallColor: '#065f46', stroke: '#6ee7b7', heightPx: 16, isPaid: true, name: '🍼 B3F Family Lounge', labelLatOffset: 0.0001, corners: rect(lon + 0.0002, lat - 0.00045, lon + 0.00125, lat + 0.00045) }
    );
    gateBarriers.push([[lon + 0.00015, lat - 0.00045], [lon + 0.00015, lat + 0.00045]]);
    exitBadges.push(
      { id: 'b3-ex1', text: '🚪 Exit B4 (West Pass)', isPaid: false, coords: [lon - 0.0015, lat - 0.00095] },
      { id: 'b3-ex2', text: '🚪 Exit B6 (Direct Lift)', isPaid: false, coords: [lon + 0.0015, lat - 0.00075] }
    );
  } else if (n === -4) {
    rooms.push(
      { id: 'b4-transfer-bridge', fillColor: '#334155', wallColor: '#1e293b', stroke: '#f472b6', heightPx: 13, isCorridor: true, isPaid: true, hideLabel: true, name: 'B4F Platform Bridge', corners: rect(lon - 0.0004, lat - 0.0010, lon + 0.0004, lat + 0.0010) },
      { id: 'b4-sobu-plat12', fillColor: '#0284c7', wallColor: '#0369a1', stroke: '#7dd3fc', heightPx: 26, isTrack: 'NS', isPaid: true, name: meta.deepLines[0], labelLatOffset: 0.0005, corners: rect(lon - 0.00135, lat - 0.00105, lon - 0.0006, lat + 0.00105) },
      { id: 'b4-keiyo-mezz', fillColor: '#db2777', wallColor: '#9d174d', stroke: '#fbcfe8', heightPx: 18, isPaid: true, name: '🎟️ B4F Gate Concourse', labelLatOffset: -0.0004, corners: rect(lon + 0.0004, lat - 0.0009, lon + 0.00135, lat + 0.0004) }
    );
    gateBarriers.push([[lon + 0.0004, lat - 0.0009], [lon + 0.0004, lat + 0.0004]]);
    exitBadges.push(
      { id: 'b4-ex1', text: '🚪 B4F Deep North Lift', isPaid: true, coords: [lon - 0.0015, lat + 0.0008] },
      { id: 'b4-ex2', text: '🚪 B4F East Escalator', isPaid: true, coords: [lon + 0.0015, lat - 0.0003] }
    );
  } else {
    rooms.push(
      { id: 'b5-cross-bridge', fillColor: '#475569', wallColor: '#1e293b', stroke: '#f8fafc', heightPx: 14, isCorridor: true, isPaid: true, hideLabel: true, name: 'B5F Lift Core', corners: rect(lon - 0.0012, lat - 0.0003, lon + 0.0012, lat + 0.0003) },
      { id: 'b5-plat-1', fillColor: '#2563eb', wallColor: '#1e40af', stroke: '#93c5fd', heightPx: 26, isTrack: 'EW', isPaid: true, name: meta.deepLines[1], labelLatOffset: 0.00068, corners: rect(lon - 0.0014, lat + 0.00035, lon + 0.0014, lat + 0.00095) },
      { id: 'b5-plat-2', fillColor: '#db2777', wallColor: '#9d174d', stroke: '#fbcfe8', heightPx: 26, isTrack: 'EW', isPaid: true, name: meta.deepLines[2], labelLatOffset: -0.00068, corners: rect(lon - 0.0014, lat - 0.00095, lon + 0.0014, lat - 0.00035) }
    );
    exitBadges.push(
      { id: 'b5-ex1', text: '🚪 Car 1•2 Lift to 1F', isPaid: true, coords: [lon - 0.0015, lat] },
      { id: 'b5-ex3', text: '🚪 Car 10 East Lift', isPaid: true, coords: [lon + 0.0015, lat] }
    );
  }

  return { rooms, sideSigns, exitBadges, gateBarriers };
};

export const getFloorAdjustedCoords = (fac, lvl, stationCoords) => {
  const [stLat, stLon] = stationCoords;
  const n = parseFloat(lvl === 'ALL' ? '0' : lvl);
  const [origLon, origLat] = fac.geometry.coordinates;
  if (fac.properties.isElevator || fac.properties.isSonar) return [origLon, origLat];

  const cat = fac.properties.category;
  if (n === -2) {
    if (cat === 'locker') return [stLon, stLat - 0.00005];
    if (cat === 'baby') return [stLon - 0.0008, stLat + 0.0007];
    if (cat === 'mobility') return fac.properties.kind === 'Slope' ? [stLon - 0.0005, stLat + 0.00055] : [stLon + 0.0008, stLat - 0.0007];
  } else if (n === -3) {
    if (cat === 'baby') return [stLon + 0.00075, stLat + 0.00005];
    if (cat === 'locker') return [stLon + 0.0006, stLat - 0.00075];
    if (cat === 'mobility') return fac.properties.kind === 'Slope' ? [stLon - 0.0009, stLat + 0.0004] : [stLon - 0.0002, stLat - 0.00075];
  } else if (n === -4) {
    if (cat === 'baby') return [stLon + 0.00085, stLat - 0.0002];
    if (cat === 'locker') return [stLon + 0.00085, stLat + 0.0002];
    if (cat === 'mobility') return fac.properties.kind === 'Slope' ? [stLon - 0.00095, stLat - 0.0005] : [stLon - 0.00095, stLat + 0.0005];
  } else if (n <= -5) {
    if (cat === 'baby') return [stLon - 0.0007, stLat];
    if (cat === 'locker') return [stLon + 0.0007, stLat];
    if (cat === 'mobility') return fac.properties.kind === 'Slope' ? [stLon - 0.0006, stLat + 0.00065] : [stLon + 0.0006, stLat - 0.00065];
  } else if (n >= 1) {
    if (cat === 'baby') return [stLon + 0.00105, stLat + 0.00025];
    if (cat === 'locker') return [stLon - 0.0005, stLat - 0.00075];
  }
  return [origLon, origLat];
};

// Compass bearing (degrees clockwise from North) so Heads-Up points your route straight UP
export const getRouteBearing = ([lon1, lat1], [lon2, lat2]) => {
  const avgLat = ((lat1 + lat2) / 2) * (Math.PI / 180);
  const dx = (lon2 - lon1) * Math.cos(avgLat);
  const dy = lat2 - lat1;
  return (Math.atan2(dx, dy) * 180) / Math.PI;
};

// Fast walking distance in meters for Sticky Edge-of-Screen Magnet pills
export const metersBetween = ([lon1, lat1], [lon2, lat2]) => {
  const avgLat = ((lat1 + lat2) / 2) * (Math.PI / 180);
  const dx = (lon2 - lon1) * 111320 * Math.cos(avgLat);
  const dy = (lat2 - lat1) * 110540;
  return Math.round(Math.hypot(dx, dy));
};

// Calculate routed corridor distance and scale walking speed to loadout (1.25m/s)
export const LOADOUT_PACE_CONFIG = {
  all: { speedMps: 1.25, label: 'Standard pace', liftWaitSec: 35, gateSec: 8 },
  luggage: { speedMps: 0.95, label: 'Big Bag pace', liftWaitSec: 45, gateSec: 12 },
  stroller: { speedMps: 0.85, label: 'Stroller pace', liftWaitSec: 50, gateSec: 15 },
  wheelchair: { speedMps: 0.8, label: 'Step-Free pace', liftWaitSec: 55, gateSec: 15 }
};

export const polylineDistanceMeters = (pts = []) => {
  if (!pts || pts.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    total += metersBetween(pts[i], pts[i + 1]);
  }
  return Math.round(total);
};

export const formatEtaLabel = (totalSeconds) => {
  const sec = Math.max(15, Math.round(totalSeconds || 0));
  if (sec < 55) return '< 1 min';
  const mins = Math.max(1, Math.round(sec / 60));
  return `~${mins} min`;
};

export const estimateRouteMetrics = ({
  walkMeters = 0,
  loadoutMode = 'all',
  floorChange = 0,
  crossesGate = false,
  isBusy = false
}) => {
  const cfg = LOADOUT_PACE_CONFIG[loadoutMode] || LOADOUT_PACE_CONFIG.all;
  const effectiveSpeed = isBusy ? cfg.speedMps * 0.82 : cfg.speedMps;
  const walkSec = walkMeters / effectiveSpeed;
  const liftSec = floorChange > 0 ? cfg.liftWaitSec + floorChange * 8 : 0;
  const gateSec = crossesGate ? cfg.gateSec : 0;
  const totalSec = Math.round(walkSec + liftSec + gateSec);

  return {
    walkMeters: Math.round(walkMeters),
    totalSec,
    etaLabel: formatEtaLabel(totalSec),
    paceLabel: cfg.label,
    liftSec,
    gateSec,
    crowdSlowdown: isBusy
  };
};
import { formatFloor, getStationMeta } from './stationData';

export const UI_STRINGS = {
  en: {
    youAreHere: 'YOU ARE HERE',
    paidZone: 'IC PAID',
    paidShort: 'IC',
    freeZone: 'FREE ZONE',
    freeShort: 'FREE',
    osmLayer: 'OSM 3D',
    blueprintLayer: 'BLUEPRINT',
    headsUp: 'Heads-Up',
    headsUpOn: 'Heads-Up ON',
    zenBanner: 'Zen Calm View • Step-Free & Quiet Oases Highlighted (Tap to exit)',
    stepFree: 'STEP-FREE',
    steps: 'Steps',
    arrived: 'Arrived',
    clear: 'Clear',
    arrivedToast: (name) => `Arrived at ${name} • Location updated`,
    walkLabel: (floor) => `${floor} Walk`,
    arriveLabel: (floor) => `${floor} Arrive`,
    boardTo: (floor) => `Board → ${floor}`,
    floorArrived: (floor) => `${floor} Arrived`,
    liftWait: '+lift wait',
    busyPace: 'Busy pace',
    wideIcGate: 'WIDE IC GATE',
    wideStrollerGate: 'Wide Stroller IC Gate',
    directLift: 'DIRECT LIFT',
    directToStreet: 'Direct to 1F Street',
    transferRequired: (floor) => `Stops at ${floor} — Transfer`,
    signsPrefix: 'Signs:',
    followSigns: (list) => `Follow signs: ${list}`,
    rideTo: 'Ride to:',
    ridingLift: (from, to) => `Riding Lift: ${from} → ${to}...`,
    zoomHint: 'Zoom',
    imHere: "I'm Here",
    tapForDetails: 'Tap for details',
    less: 'Less',
    controlsExpand: 'Controls, Filters & Hubs',
    controlsCollapse: 'Slide Down for Full 3D Map',
    searchPlaceholderShort: (station, op, count) => `${station} (${op}) — Search ${count} stations`,
    searchPlaceholderModal: (count) => `Search ${count} stations (English, 日本語, or operator)...`,
    close: 'Close',
    allCount: (count) => `All (${count})`,
    flagshipHubs: '3D Flagship Hubs',
    noStationsMatch: (q) => `No stations matched "${q}". Try an English name, kanji, or switch operator to All.`,
    perDayShort: (k) => `${k}k/day`,
    exit1fBtn: '1F Exit',
    intelBtn: 'Intel',
    routeBtn: 'Route',
    routesAndList: 'Routes & List',
    zen: 'Zen',
    exitZen: 'Exit Zen',
    signsOn: 'Signs: ON',
    signsOff: 'Signs: OFF',
    allPins: 'All Pins',
    reset: 'Reset',
    routesTitle: (station) => `${station} Routes`,
    backToMap: 'Back to Map',
    allFloorsAndExits: (count) => `All Floors & Exits (${count})`,
    floorOnly: (floor, count) => `${floor} Only (${count})`,
    liftRoute: 'Lift Route',
    routeAction: 'Route',
    icPaidFull: 'IC Paid Zone',
    freeFull: 'Free Zone',
    smoothFlow: (level) => `Smooth Flow (${level})`,
    delayMin: (m) => `+${m}m Delay`,
    oasisEscape: '1F Oasis Escape',
    liveOdpt: 'LIVE ODPT',
    demo: 'DEMO',
    passWideGate: 'Pass Wide Stroller / Wheelchair IC Gate',
    passIcGate: 'Pass IC Ticket Gate',
    exitPaid: 'Exit Paid Zone',
    enterPaid: 'Enter Paid Zone',
    walkToLift: (floor, name, m) => `Walk on ${floor} to ${name} (~${m}m)`,
    rideLiftStep: (name, from, to, isDirect) =>
      `Ride ${name} from ${from} → ${to}${isDirect ? ' (Direct to 1F Street)' : ''}`,
    arriveMultiStep: (name, floor, m) => `Arrive at ${name} on ${floor} (~${m}m from lift)`,
    walkSimpleStep: (m, name) => `Walk ~${m}m toward ${name}`,
    arriveSimpleStep: (name) => `Arrive at ${name}`,
    stepFreeWalkSuffix: (m) => ` (~${m}m step-free walk)`,
    toSuffix: (name, m) => ` to ${name} (~${m}m)`,
    clusterTooltip: (count) => `${count} station facilities — Tap to zoom in`,
    boardLiftTooltip: (name, floor) => `${name} — Tap to board lift to ${floor}`,
    cautionStroller: 'Caution: Fold Stroller',
    // Intel Drawer / StationDetail
    intelTitle: 'Live ODPT Station Intel',
    intelLoading: (name) => `Loading live ODPT intel for ${name}...`,
    intelError: (name) => `Could not load ODPT intel for ${name}.`,
    hubCarrier: 'Hub carrier:',
    dailyPassengers: (year) => `DAILY PASSENGERS${year ? ` (${year})` : ''}`,
    boardingAlighting: 'Boarding + Alighting',
    boardingOnly: 'Boarding only',
    liveTrainDelay: 'LIVE TRAIN DELAY',
    delayAvg: (m) => `+${m} min avg`,
    onTime: '0 min (On Time)',
    connectedLines: (n) => `${n} connected ODPT lines`,
    stationLineStatus: 'Station Line Operating Status',
    noBulletins: "No active status bulletins reported for this operator's lines.",
    networkAlerts: 'Greater Tokyo Network Alerts',
    activeCount: (n) => `${n} Active`,
    allClear: 'All reporting ODPT lines across Tokyo are running normally.',
    congestionRankings: 'ODPT Operator Congestion Rankings',
    tapToJump: 'Tap to jump',
    loadingRankings: (op) => `Loading ${op} passenger rankings...`,
    noRankings: (op) => `No passenger survey rankings available for ${op}.`,
    perDayFull: (count) => `${count}/day`,
    busyBadge: { busy: 'BUSY HUB', normal: 'MODERATE', quiet: 'QUIET' },
    busyShort: { busy: 'BUSY', normal: 'NORMAL', quiet: 'QUIET' },
    demosBtn: 'Demos',
    shareBtn: 'Share',
    linkCopied: 'Shareable link copied to clipboard',
    demosTitle: '1-Tap Demo Scenarios',
    demosSubtitle: 'Jump straight into key step-free & live ODPT flows',
    copyCurrentLink: 'Copy Current View Link',
    launchScenario: 'Launch'
  },
  ja: {
    youAreHere: '現在地',
    paidZone: 'IC改札内',
    paidShort: 'IC',
    freeZone: '改札外・無料',
    freeShort: '無料',
    osmLayer: 'OSM 3D',
    blueprintLayer: '見取図',
    headsUp: '進行方向上',
    headsUpOn: '進行方向 ON',
    zenBanner: '静かモード • 段差なし＆休憩スペースを強調中（タップで終了）',
    stepFree: '段差なし',
    steps: '案内手順',
    arrived: '到着',
    clear: '解除',
    arrivedToast: (name) => `${name} に到着 • 現在地を更新しました`,
    walkLabel: (floor) => `${floor} 移動`,
    arriveLabel: (floor) => `${floor} 到着`,
    boardTo: (floor) => `乗車 → ${floor}`,
    floorArrived: (floor) => `${floor} 到着済`,
    liftWait: '+EV待ち',
    busyPace: '混雑補正',
    wideIcGate: '広幅IC改札',
    wideStrollerGate: '広幅 IC 改札 (ベビーカー可)',
    directLift: '地上直通EV',
    directToStreet: '1F 地上直通',
    transferRequired: (floor) => `${floor}止まり — 乗換`,
    signsPrefix: '案内表示:',
    followSigns: (list) => `案内表示に従う: ${list}`,
    rideTo: '行き先階:',
    ridingLift: (from, to) => `EV移動中: ${from} → ${to}...`,
    zoomHint: '拡大',
    imHere: '現在地に',
    tapForDetails: 'タップで詳細',
    less: '閉じる',
    controlsExpand: '操作・フィルター・主要駅',
    controlsCollapse: '下げて3Dマップを広く表示',
    searchPlaceholderShort: (station, op, count) => `${station}（${op}）— ${count}駅から検索`,
    searchPlaceholderModal: (count) => `${count}駅から検索（駅名・英語・事業者）...`,
    close: '閉じる',
    allCount: (count) => `すべて (${count})`,
    flagshipHubs: '3D 対応主要ターミナル',
    noStationsMatch: (q) => `「${q}」に一致する駅がありません。漢字・英語、または「すべて」をお試しください。`,
    perDayShort: (k) => `${k}千人/日`,
    exit1fBtn: '1F出口',
    intelBtn: '駅情報',
    routeBtn: 'ルート',
    routesAndList: 'ルート・一覧',
    zen: '静か',
    exitZen: '通常へ',
    signsOn: '標識: ON',
    signsOff: '標識: OFF',
    allPins: '全表示',
    reset: 'リセット',
    routesTitle: (station) => `${station} ルート案内`,
    backToMap: 'マップへ戻る',
    allFloorsAndExits: (count) => `全階層・出口 (${count})`,
    floorOnly: (floor, count) => `${floor} のみ (${count})`,
    liftRoute: 'EV乗換',
    routeAction: '案内',
    icPaidFull: 'IC改札内',
    freeFull: '改札外・無料',
    smoothFlow: (level) => `通常運行 (${level})`,
    delayMin: (m) => `約+${m}分遅延`,
    oasisEscape: '1F休憩へ避難',
    liveOdpt: 'ライブ運行',
    demo: 'デモ',
    passWideGate: '広幅IC改札（ベビーカー・車いす可）を通過',
    passIcGate: 'IC改札を通過',
    exitPaid: '出場',
    enterPaid: '入場',
    walkToLift: (floor, name, m) => `${floor} で ${name} へ移動（約${m}m）`,
    rideLiftStep: (name, from, to, isDirect) =>
      `${name} で ${from} → ${to}${isDirect ? '（1F 地上直通）' : ''}`,
    arriveMultiStep: (name, floor, m) => `${floor} の ${name} に到着（EVから約${m}m）`,
    walkSimpleStep: (m, name) => `${name} 方面へ約${m}m移動`,
    arriveSimpleStep: (name) => `${name} に到着`,
    stepFreeWalkSuffix: (m) => `（段差なし 約${m}m）`,
    toSuffix: (name, m) => `（${name} まで約${m}m）`,
    clusterTooltip: (count) => `施設 ${count}件 — タップで拡大`,
    boardLiftTooltip: (name, floor) => `${name} — タップで ${floor} へ移動`,
    cautionStroller: '注意: ベビーカーは折りたたむ',
    // Intel Drawer / StationDetail
    intelTitle: 'リアルタイム ODPT 駅情報',
    intelLoading: (name) => `${name} の ODPT 情報を読み込み中...`,
    intelError: (name) => `${name} の ODPT 情報を取得できませんでした。`,
    hubCarrier: '事業者切替:',
    dailyPassengers: (year) => `1日平均乗降人員${year ? ` (${year}年)` : ''}`,
    boardingAlighting: '乗車＋降車',
    boardingOnly: '乗車人員のみ',
    liveTrainDelay: '現在の平均遅延',
    delayAvg: (m) => `約 +${m}分`,
    onTime: '0分（平常運転）',
    connectedLines: (n) => `接続 ODPT 路線: ${n}線`,
    stationLineStatus: '当駅の路線運行状況',
    noBulletins: 'この事業者の路線に関する運行情報はありません。',
    networkAlerts: '首都圏ネットワーク運行情報',
    activeCount: (n) => `${n}件 遅延・異常`,
    allClear: '取得中の首都圏 ODPT 各線は平常運転しています。',
    congestionRankings: '事業者別 混雑ランキング',
    tapToJump: 'タップで移動',
    loadingRankings: (op) => `${op} の乗降人員ランキングを読み込み中...`,
    noRankings: (op) => `${op} の乗降人員データがありません。`,
    perDayFull: (count) => `${count}人/日`,
    busyBadge: { busy: '混雑駅', normal: 'やや混雑', quiet: '空いている' },
    busyShort: { busy: '混雑', normal: '普通', quiet: '空' },
    demosBtn: 'デモ',
    shareBtn: '共有',
    linkCopied: '共有URLをコピーしました',
    demosTitle: 'ワンタップ・デモシナリオ',
    demosSubtitle: '主要なバリアフリー案内・3D機能をすぐに体験',
    copyCurrentLink: '現在の画面URLをコピー',
    launchScenario: '開始'
  }
};

export const t = (lang, key, ...args) => {
  const dict = UI_STRINGS[lang] || UI_STRINGS.en;
  const val = dict[key] ?? UI_STRINGS.en[key];
  return typeof val === 'function' ? val(...args) : val;
};

const LOADOUT_JA = {
  all: { label: '標準', hint: null },
  stroller: {
    label: 'ベビーカー',
    hint: 'EV・広幅改札・ベビールームを優先（エスカレーターを薄く表示）'
  },
  luggage: {
    label: '大型荷物',
    hint: 'EV・エスカレーター・大型ロッカーを優先'
  },
  wheelchair: {
    label: '段差なし',
    hint: '段差ゼロの経路・エレベーター・スロープのみ表示'
  }
};

const FILTER_JA = {
  mobility: 'EV・スロープ',
  bench: '休憩スペース',
  locker: 'ロッカー',
  baby: '授乳・おむつ'
};

const PACE_JA = {
  all: '標準ペース',
  luggage: '大型荷物ペース',
  stroller: 'ベビーカーペース',
  wheelchair: 'バリアフリーペース'
};

const KIND_JA = {
  'Street Exit': '地上出口',
  Facility: '施設',
  Elevator: 'エレベーター',
  Escalator: 'エスカレーター',
  Slope: 'スロープ',
  'Rest Oasis': '休憩スペース',
  'Coin Locker': 'コインロッカー',
  'Baby Room': 'ベビールーム'
};

export const getLocalizedLoadoutLabel = (mode, lang) =>
  lang === 'ja' ? LOADOUT_JA[mode.id]?.label || mode.label : mode.label;

export const getLocalizedLoadoutHint = (mode, lang) =>
  lang === 'ja' ? LOADOUT_JA[mode.id]?.hint ?? mode.hint : mode.hint;

export const getLocalizedFilterLabel = (chip, lang) =>
  lang === 'ja' ? FILTER_JA[chip.id] || chip.label : chip.label;

export const getLocalizedPace = (loadoutMode, enFallback, lang) =>
  lang === 'ja' ? PACE_JA[loadoutMode] || PACE_JA.all : enFallback;

export const getLocalizedKind = (kind, lang) =>
  lang === 'ja' ? KIND_JA[kind] || kind : kind;

export const getLocalizedEta = (totalSeconds, enFallback, lang) => {
  if (lang !== 'ja') return enFallback;
  const sec = Math.max(15, Math.round(totalSeconds || 0));
  if (sec < 55) return '1分未満';
  return `約${Math.max(1, Math.round(sec / 60))}分`;
};

export const getLocalizedFloorName = (lvl, lang) => {
  if (lvl === 'ALL') return lang === 'ja' ? '全階層' : 'All Floors';
  return formatFloor(lvl);
};

export const getLocalizedStartSpotName = (name = '', lang) => {
  if (lang !== 'ja') return name;
  return name
    .replace(/\bMain Gate\b/g, '中央改札')
    .replace(/\bConcourse\b/g, 'コンコース')
    .replace(/\bLift Doors\b/g, 'EV降口');
};

export const getLocalizedHeading = (startCoords, destCoords, stationKey, lang) => {
  const [sLon, sLat] = startCoords;
  const [tLon, tLat] = destCoords;
  const dLon = tLon - sLon;
  const dLat = tLat - sLat;
  const angleDeg = (Math.atan2(dLat, dLon) * 180) / Math.PI;

  let dirKey = 'North';
  if (angleDeg >= 67.5 && angleDeg < 112.5) dirKey = 'North';
  else if (angleDeg >= 22.5 && angleDeg < 67.5) dirKey = 'North-East';
  else if (angleDeg >= -22.5 && angleDeg < 22.5) dirKey = 'East';
  else if (angleDeg >= -67.5 && angleDeg < -22.5) dirKey = 'South-East';
  else if (angleDeg >= -112.5 && angleDeg < -67.5) dirKey = 'South';
  else if (angleDeg >= -157.5 && angleDeg < -112.5) dirKey = 'South-West';
  else if (angleDeg >= 112.5 && angleDeg < 157.5) dirKey = 'North-West';
  else dirKey = 'West';

  const meta = getStationMeta(stationKey);

  if (lang === 'ja') {
    const dirJaMap = {
      North: '北',
      'North-East': '北東',
      East: '東',
      'South-East': '南東',
      South: '南',
      'South-West': '南西',
      West: '西',
      'North-West': '北西'
    };
    const dirJa = dirJaMap[dirKey] || '前方';
    if (dLon < -0.00018) return `${meta.westJa}方面（${dirJa}）へ進む`;
    if (dLon > 0.00018) return `${meta.eastJa}方面（${dirJa}）へ進む`;
    return `${dirJa}へ進む`;
  }

  let sideCue = '';
  if (dLon < -0.00018) sideCue = ` toward ${meta.westShort}`;
  else if (dLon > 0.00018) sideCue = ` toward ${meta.eastShort}`;
  return `Head ${dirKey}${sideCue}`;
};

const RAILWAY_JA_MAP = {
  Yamanote: '山手線',
  ChuoRapid: '中央線快速',
  ChuoSobuLocal: '中央・総武線各駅停車',
  KeihinTohokuNegishi: '京浜東北・根岸線',
  SobuRapid: '総武快速線',
  Tokaido: '東海道線',
  Yokosuka: '横須賀線',
  Keiyo: '京葉線',
  SaikyoKawagoe: '埼京線',
  ShonanShinjuku: '湘南新宿ライン',
  JobanRapid: '常磐快速線',
  Marunouchi: '丸ノ内線',
  Ginza: '銀座線',
  Hibiya: '日比谷線',
  Tozai: '東西線',
  Chiyoda: '千代田線',
  Yurakucho: '有楽町線',
  Hanzomon: '半蔵門線',
  Namboku: '南北線',
  Fukutoshin: '副都心線',
  Oedo: '大江戸線',
  Asakusa: '浅草線',
  Mita: '三田線',
  Shinjuku: '新宿線',
  Main: '本線'
};

const RAILWAY_EN_MAP = {
  Yamanote: 'Yamanote Line',
  ChuoRapid: 'Chuo Rapid',
  ChuoSobuLocal: 'Chuo-Sobu Local',
  KeihinTohokuNegishi: 'Keihin-Tohoku Line',
  SobuRapid: 'Sobu Rapid',
  Tokaido: 'Tokaido Line',
  Yokosuka: 'Yokosuka Line',
  Keiyo: 'Keiyo Line',
  SaikyoKawagoe: 'Saikyo Line',
  ShonanShinjuku: 'Shonan-Shinjuku Line',
  JobanRapid: 'Joban Rapid',
  Marunouchi: 'Marunouchi Line',
  Ginza: 'Ginza Line',
  Hibiya: 'Hibiya Line',
  Tozai: 'Tozai Line',
  Chiyoda: 'Chiyoda Line',
  Yurakucho: 'Yurakucho Line',
  Hanzomon: 'Hanzomon Line',
  Namboku: 'Namboku Line',
  Fukutoshin: 'Fukutoshin Line',
  Oedo: 'Oedo Line',
  Asakusa: 'Asakusa Line',
  Mita: 'Mita Line',
  Shinjuku: 'Shinjuku Line',
  Main: 'Main Line'
};

const ODPT_CAUSE_EN_MAP = [
  [/人身事故/, 'track incident'],
  [/異音の確認|異音/, 'unusual sound inspection'],
  [/お客さま救護|急病人救護|救護/, 'medical assistance'],
  [/信号装置|信号点検|信号関係/, 'signal inspection'],
  [/車両点検|車両故障/, 'train inspection'],
  [/安全確認|線路内立入|線路内人立入/, 'safety check'],
  [/踏切/, 'level crossing check'],
  [/荷物挟まり|ドア点検/, 'door inspection'],
  [/混雑/, 'station crowding'],
  [/強風|暴風/, 'strong winds'],
  [/大雨|豪雨|落雷/, 'severe weather'],
  [/大雪|積雪/, 'snow'],
  [/地震/, 'earthquake safety check'],
  [/ダイヤ乱れ|ダイヤが乱れ/, 'schedule disruption'],
  [/直通運転/, 'through-service disruption']
];

const HAS_JA_REGEX = /[\u3040-\u30ff\u4e00-\u9faf]/;

export const formatLocalizedLineAlert = (statusObj, enFallback, lang) => {
  const rawLine = (statusObj?.railway || '').replace(/^odpt\.Railway:/i, '');
  const lineKey = rawLine.split('.').pop() || rawLine;
  const rawText = (statusObj?.text || statusObj?.status || '').trim();

  if (lang === 'en') {
    if (!statusObj) return enFallback || 'Normal Service';
    if (enFallback && !HAS_JA_REGEX.test(enFallback)) return enFallback;

    const lineEn =
      RAILWAY_EN_MAP[lineKey] ||
      lineKey.replace(/([a-z])([A-Z])/g, '$1 $2') ||
      'Service';

    let action = 'Service advisory';
    if (!rawText || /平常|normal/i.test(rawText)) {
      action = 'Normal Service';
    } else if (/見合わせ|運休|suspend/i.test(rawText)) {
      action = 'Service suspended';
    } else if (/直通運転.*中止/.test(rawText)) {
      action = 'Through-service suspended';
    } else if (/運転再開/.test(rawText)) {
      action = 'Service resumed (delays remain)';
    } else if (/遅れ|遅延|乱れ|delay/i.test(rawText)) {
      action = 'Delays reported';
    }

    const causeMatch = ODPT_CAUSE_EN_MAP.find(([regex]) => regex.test(rawText));
    const detail =
      causeMatch && action !== 'Normal Service'
        ? `${action} due to ${causeMatch[1]}`
        : action;

    return `${lineEn}: ${detail}`;
  }

  if (!statusObj) return '平常運転';

  const lineJa = RAILWAY_JA_MAP[lineKey] || lineKey;
  const hasJapanese = HAS_JA_REGEX.test(rawText);

  let msgJa = rawText;
  if (!rawText || /normal/i.test(rawText)) {
    msgJa = '平常運転';
  } else if (!hasJapanese) {
    if (/suspend/i.test(rawText)) msgJa = '運転見合わせ';
    else if (/delay/i.test(rawText)) msgJa = '列車遅延あり';
  }

  if (lineJa && msgJa.startsWith(lineJa)) return msgJa;
  return lineJa ? `${lineJa}: ${msgJa}` : msgJa;
};
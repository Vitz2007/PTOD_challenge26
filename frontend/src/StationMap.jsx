import React, { useState, useMemo, useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { AmbientLight, DirectionalLight, LightingEffect } from '@deck.gl/core';
import { MapLibreOverlay } from '@deck.gl/maplibre';
import { PolygonLayer, PathLayer, ColumnLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { TripsLayer } from '@deck.gl/geo-layers';
import './MapStyles.css';
import StationDetail from './StationDetail';
import {
  STATIONS,
  FLAGSHIP_KEYS,
  registerDynamicStation,
  useOverpassStation,
  useStationCongestion,
  useAllOdptStations,
  useOdptOperators,
  translateOdptStatus
} from './hooks/useOverpassStation';
import {
  FILTER_CHIPS,
  LOADOUT_MODES,
  STATION_LANDMARKS,
  formatFloor,
  getFloorDepthLabel,
  getFloorColor,
  getElevatorStreetAccess,
  getFacilityPaidStatus,
  getPinSemanticClass,
  hexToRgba,
  rect,
  splitEmojiLabel,
  distToPolyline,
  boxesOverlap,
  buildTripData,
  buildDetailedFloorLayout,
  getFloorAdjustedCoords,
  getRouteBearing,
  metersBetween,
  polylineDistanceMeters,
  estimateRouteMetrics
} from './data/stationData';
import {
  PIN_ICON_CONFIG,
  resolveIconKey,
  resolveRoomIconKey,
  getTransitAccentColor,
  resolveLandmarkIconKey,
  getFacilitySvgMarkup,
  FacilityIcon,
  HUD_ICON_MAP,
  stripEmojiPrefix
} from './data/facilityIcons';
import {
  t,
  UI_STRINGS,
  getLocalizedLoadoutLabel,
  getLocalizedLoadoutHint,
  getLocalizedFilterLabel,
  getLocalizedPace,
  getLocalizedKind,
  getLocalizedEta,
  getLocalizedFloorName,
  getLocalizedStartSpotName,
  getLocalizedHeading,
  formatLocalizedLineAlert
} from './data/i18n';

import { DEMO_SCENARIOS } from './data/demoScenarios';

const DARK_VECTOR_BASEMAP = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
const VALID_URL_FLOORS = new Set(['ALL', '2', '1', '0', '-1', '-2', '-3', '-4', '-5']);
const VALID_URL_LOADOUTS = new Set(['all', 'stroller', 'luggage', 'wheelchair']);

const getInitialUrlParams = () => {
  if (typeof window === 'undefined') return {};
  const sp = new URLSearchParams(window.location.search);
  return {
    station: (sp.get('station') || '').toLowerCase().trim(),
    op: (sp.get('op') || '').trim(),
    floor: (sp.get('floor') || '').trim(),
    loadout: (sp.get('loadout') || '').toLowerCase().trim(),
    zen: sp.get('zen') === '1',
    lang: (sp.get('lang') || '').toLowerCase().trim()
  };
};
const FLOOR_SPACING_M = 14;

const DECK_LIGHTING_EFFECT = new LightingEffect({
  ambientLight: new AmbientLight({ color: [220, 235, 255], intensity: 1.35 }),
  keyLight: new DirectionalLight({ color: [255, 255, 255], intensity: 1.9, direction: [-1, -2, -3] }),
  rimLight: new DirectionalLight({ color: [120, 210, 255], intensity: 0.95, direction: [2, 1.5, -2] })
});

const DECK_MATERIAL = {
  ambient: 0.42,
  diffuse: 0.68,
  shininess: 52,
  specularColor: [180, 225, 255]
};

export default function StationMap() {
  const [initialParams] = useState(() => getInitialUrlParams());
  const [lang, setLang] = useState(() => {
    if (initialParams.lang === 'ja' || initialParams.lang === 'en') return initialParams.lang;
    try {
      return localStorage.getItem('ptod_lang') === 'ja' ? 'ja' : 'en';
    } catch {
      return 'en';
    }
  });
  const [station, setStation] = useState(() =>
    initialParams.station && STATIONS[initialParams.station] ? initialParams.station : 'tokyo'
  );
  const [selectedOperator, setSelectedOperator] = useState(() => {
    if (initialParams.op) return initialParams.op;
    const initKey = initialParams.station && STATIONS[initialParams.station] ? initialParams.station : 'tokyo';
    return STATIONS[initKey]?.operators?.[0] || 'JR-East';
  });
  const [isHubCollapsed, setIsHubCollapsed] = useState(true);
  const [expandAlertText, setExpandAlertText] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [pendingScenario, setPendingScenario] = useState(null);
  const [shareToast, setShareToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpFilter, setSearchOpFilter] = useState('ALL');
  const [selectedFloor, setSelectedFloor] = useState(() =>
    VALID_URL_FLOORS.has(initialParams.floor) ? initialParams.floor : '0'
  );
  const [isZenMode, setIsZenMode] = useState(() => Boolean(initialParams.zen));
  const [isHeadsUp, setIsHeadsUp] = useState(false);
  const [loadoutMode, setLoadoutMode] = useState(() =>
    VALID_URL_LOADOUTS.has(initialParams.loadout) ? initialParams.loadout : 'all'
  );
  const [isFlipped, setIsFlipped] = useState(false);
  const [directoryScope, setDirectoryScope] = useState('floor'); // 'floor' | 'all'
  const [showIntelDrawer, setShowIntelDrawer] = useState(false);
  const [activeFilters, setActiveFilters] = useState([]);
  const [escapeActive, setEscapeActive] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [startSpot, setStartSpot] = useState(null);
  const [targetDest, setTargetDest] = useState(null);
  const [activeElevator, setActiveElevator] = useState(null);
  const [multiFloorPlan, setMultiFloorPlan] = useState(null);
  const [showRouteSteps, setShowRouteSteps] = useState(false);
  const [arrivalDestName, setArrivalDestName] = useState(null);
  const [ridingMessage, setRidingMessage] = useState(null);
  const [isRidingCab, setIsRidingCab] = useState(false);
  const [isPeekingPuck, setIsPeekingPuck] = useState(false);
  const [peekingLandmarkId, setPeekingLandmarkId] = useState(null);
  const [cameraTick, setCameraTick] = useState(0);
  const [zoomTier, setZoomTier] = useState('close'); // 'close' (>=16.8) | 'mid' (16.0-16.8) | 'far' (<16.0)

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const deckOverlayRef = useRef(null);
  const baseLayersRef = useRef([]);
  const markersRef = useRef([]);
  const skipStartResetRef = useRef(false);
  const peekTimerRef = useRef(null);
  const lmPeekTimerRef = useRef(null);
  const arrivalTimerRef = useRef(null);
  const shareTimerRef = useRef(null);
  const pendingUrlStationRef = useRef(
    initialParams.station && !STATIONS[initialParams.station]
      ? { station: initialParams.station, op: initialParams.op }
      : null
  );

  const { data } = useOverpassStation(station);
  const { data: stationDetail } = useStationCongestion(station, selectedOperator);
  const { data: allOdptStations = [] } = useAllOdptStations();
  const { data: odptOperators = [] } = useOdptOperators();

  // Resolve shared URLs pointing to any of the 1,300+ dynamic ODPT stations
  useEffect(() => {
    const req = pendingUrlStationRef.current;
    if (!req || allOdptStations.length === 0) return;

    const match = allOdptStations.find((feat) => {
      const p = feat.properties || {};
      const nameMatch =
        (p.name || '').toLowerCase() === req.station ||
        (p.name_en || '').toLowerCase() === req.station;
      if (!nameMatch) return false;
      return req.op ? p.operator === req.op : true;
    });

    if (match) {
      const { stationKey, operator: opCode } = registerDynamicStation(match);
      setStation(stationKey);
      setSelectedOperator(req.op || opCode);
    }
    pendingUrlStationRef.current = null;
  }, [allOdptStations]);

  // Keep browser URL synced with current view for 1-tap sharing & reload persistence
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const stationSlug = (STATIONS[station]?.apiName || station).toLowerCase();
    sp.set('station', stationSlug);
    sp.set('op', selectedOperator);
    sp.set('floor', selectedFloor);
    sp.set('loadout', loadoutMode);
    if (isZenMode) sp.set('zen', '1');
    else sp.delete('zen');
    sp.set('lang', lang);

    const nextUrl = `${window.location.pathname}?${sp.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [station, selectedOperator, selectedFloor, loadoutMode, isZenMode, lang]);

  useEffect(() => {
    try {
      localStorage.setItem('ptod_lang', lang);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, [lang]);

  useEffect(() => {
    if (targetDest) {
      setIsHubCollapsed(true);
    } else {
      setShowRouteSteps(false);
    }
  }, [targetDest]);

  useEffect(() => {
    if (!showSearchModal && !showDemoModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSearchModal(false);
        setShowDemoModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSearchModal, showDemoModal]);

  const activeStationDisplayName =
    lang === 'ja' ? STATIONS[station].nameJa || STATIONS[station].name : STATIONS[station].name;

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allOdptStations
      .filter((feat) => {
        const p = feat.properties || {};
        if (searchOpFilter !== 'ALL' && p.operator !== searchOpFilter) return false;
        if (!q) return true;
        return (
          (p.name_en || '').toLowerCase().includes(q) ||
          (p.name || '').toLowerCase().includes(q) ||
          (p.name_ja || '').toLowerCase().includes(q) ||
          (p.operator || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 25);
  }, [allOdptStations, searchQuery, searchOpFilter]);

  const handleSelectStation = (stationKey, operatorCode = 'JR-East') => {
    setStation(stationKey);
    setSelectedOperator(operatorCode);
    setSelectedFloor('0');
    setEscapeActive(false);
    setTargetDest(null);
    setActiveElevator(null);
    setMultiFloorPlan(null);
    setShowRouteSteps(false);
    setDirectoryScope('floor');
    setExpandAlertText(false);
    setShowSearchModal(false);
    setSearchQuery('');
  };

  const floorsToDisplay = data?.floors || STATIONS[station].defaultFloors;

  const triggerPuckPeek = () => {
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    setIsPeekingPuck(true);
    peekTimerRef.current = setTimeout(() => setIsPeekingPuck(false), 3500);
  };

  const triggerLandmarkPeek = (id) => {
    if (lmPeekTimerRef.current) clearTimeout(lmPeekTimerRef.current);
    setPeekingLandmarkId((prev) => (prev === id ? null : id));
    lmPeekTimerRef.current = setTimeout(() => setPeekingLandmarkId(null), 6500);
  };

  const handleSetLandmarkAsHere = (lm) => {
    if (lmPeekTimerRef.current) clearTimeout(lmPeekTimerRef.current);
    setStartSpot({
      name: `${lm.ja} (${lm.label})`,
      coords: lm.coords,
      isPaid: !!lm.isPaid
    });
    setPeekingLandmarkId(null);
    triggerPuckPeek();
  };

  useEffect(() => {
    return () => {
      if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
      if (lmPeekTimerRef.current) clearTimeout(lmPeekTimerRef.current);
      if (arrivalTimerRef.current) clearTimeout(arrivalTimerRef.current);
    };
  }, []);

  const { sideSigns, exitBadges, pointFacilities, roomLabels, floorChecklist } = useMemo(() => {
    const stationInfo = STATIONS[station];
    const { rooms: builtRooms, sideSigns: builtSides, exitBadges: builtExits } = buildDetailedFloorLayout(
      stationInfo.coords,
      selectedFloor,
      station
    );

    const labels = builtRooms
      .filter((r) => !r.isSlab && !r.hideLabel && r.name)
      .map((r) => ({
        id: r.id,
        name: r.name,
        nameJa: r.nameJa || '',
        isPaid: r.isPaid,
        coords: [
          (r.corners[0][0] + r.corners[2][0]) / 2,
          r.labelLatOffset ? STATIONS[station].coords[0] + r.labelLatOffset : (r.corners[0][1] + r.corners[2][1]) / 2
        ],
        color: r.fillColor
      }));

    if (!data) {
      return {
        sideSigns: builtSides, exitBadges: builtExits,
        pointFacilities: [], roomLabels: labels, floorChecklist: []
      };
    }

    const matchFloor = (f) => selectedFloor === 'ALL' || f.properties.levels.includes(selectedFloor);
    const matchCategory = (f) =>
      activeFilters.length === 0 ||
      f.properties.sonarType === 'crowded' ||
      activeFilters.includes(f.properties.category);

    const pts = data.features
      .filter((f) => f.geometry.type === 'Point' && matchFloor(f) && matchCategory(f))
      .map((f) => ({
        ...f,
        properties: {
          ...f.properties,
          isPaidZone: getFacilityPaidStatus(f)
        },
        geometry: {
          ...f.geometry,
          coordinates: getFloorAdjustedCoords(f, selectedFloor, stationInfo.coords)
        }
      }));

    const checklist = pts.filter((f) => f.properties.isFacility);

    return {
      sideSigns: builtSides, exitBadges: builtExits,
      pointFacilities: pts, roomLabels: labels, floorChecklist: checklist
    };
  }, [data, station, selectedFloor, activeFilters]);

  const allFloorsDestinations = useMemo(() => {
    const stationInfo = STATIONS[station];
    const items = [];

    const groundLayout = buildDetailedFloorLayout(stationInfo.coords, '0', station);
    (groundLayout.exitBadges || []).forEach((ex) => {
      items.push({
        id: `exit-0-${ex.id}`,
        name: stripEmojiPrefix(ex.text),
        nameJa: ex.textJa || '',
        kind: 'Street Exit',
        floor: '0',
        coords: ex.coords,
        isPaid: !!ex.isPaid,
        isExit: true,
        iconKey: 'exit',
        semanticClass: 'pin-step-free'
      });
    });

    if (data?.features) {
      floorsToDisplay.forEach((lvl) => {
        data.features.forEach((f) => {
          if (f.geometry.type !== 'Point') return;
          if (!f.properties.isFacility || f.properties.isElevator) return;
          if (f.properties.kind === 'Escalator' || f.properties.sonarType === 'crowded') return;
          if (!f.properties.levels?.includes(lvl)) return;

          items.push({
            id: `all-${lvl}-${f.properties.id}`,
            name: stripEmojiPrefix(f.properties.name),
            kind: f.properties.kind || 'Facility',
            floor: lvl,
            coords: getFloorAdjustedCoords(f, lvl, stationInfo.coords),
            isPaid: getFacilityPaidStatus(f),
            isExit: false,
            iconKey: resolveIconKey(f.properties),
            semanticClass: getPinSemanticClass(f)
          });
        });
      });
    }

    return items;
  }, [data, station, floorsToDisplay]);

  const findBestTransferElevator = (originFloor, destFloor, originCoords, destCoords) => {
    const elevators = (data?.features || []).filter(
      (f) => f.geometry.type === 'Point' && f.properties.isElevator
    );
    if (elevators.length === 0) return null;

    const directMatches = elevators.filter(
      (f) => f.properties.levels?.includes(originFloor) && f.properties.levels?.includes(destFloor)
    );
    const originMatches = elevators.filter((f) => f.properties.levels?.includes(originFloor));
    const pool = directMatches.length > 0 ? directMatches : originMatches.length > 0 ? originMatches : elevators;

    const stationCoords = STATIONS[station].coords;
    const scored = pool.map((f) => {
      const originElevCoords = getFloorAdjustedCoords(f, originFloor, stationCoords);
      const destElevCoords = getFloorAdjustedCoords(f, destFloor, stationCoords);
      const access = getElevatorStreetAccess(f.properties.levels || []);
      const walkScore =
        metersBetween(originCoords, originElevCoords) +
        metersBetween(destElevCoords, destCoords) -
        (destFloor === '0' && access.isDirect ? 18 : 0);

      return {
        rawFeature: f,
        id: f.properties.id,
        name: stripEmojiPrefix(f.properties.name),
        originCoords: originElevCoords,
        destCoords: destElevCoords,
        levels: f.properties.levels || [originFloor, destFloor],
        isPaid: getFacilityPaidStatus(f),
        isDirect: access.isDirect,
        walkScore
      };
    });

    scored.sort((a, b) => a.walkScore - b.walkScore);
    return scored[0];
  };

  const startMultiFloorRoute = (destItem) => {
    const originFloor = selectedFloor === 'ALL' ? '0' : selectedFloor;
    const destFloor = destItem.floor || '0';
    const cleanName = stripEmojiPrefix(destItem.name);
    const destIconKey = destItem.iconKey || resolveIconKey(destItem);

    if (originFloor === destFloor) {
      setMultiFloorPlan(null);
      setActiveElevator(null);
      if (selectedFloor === 'ALL') {
        skipStartResetRef.current = true;
        setSelectedFloor(originFloor);
      }
      setTargetDest({
        name: cleanName,
        iconKey: destIconKey,
        coords: destItem.coords,
        isPaid: !!destItem.isPaid,
        isElevator: false
      });
      setIsFlipped(false);
      setIsHubCollapsed(true);
      return;
    }

    const [stLat, stLon] = STATIONS[station].coords;
    const currentOriginSpot = startSpot || {
      name: `${formatFloor(originFloor)} Main Gate`,
      coords: [stLon - 0.0012, stLat + 0.00065],
      isPaid: false
    };

    const lift = findBestTransferElevator(originFloor, destFloor, currentOriginSpot.coords, destItem.coords);
    if (!lift) {
      setMultiFloorPlan(null);
      setSelectedFloor(destFloor);
      setTargetDest({
        name: cleanName,
        iconKey: destIconKey,
        coords: destItem.coords,
        isPaid: !!destItem.isPaid,
        isElevator: false
      });
      setIsFlipped(false);
      return;
    }

    const plan = {
      originFloor,
      destFloor,
      originStartSpot: currentOriginSpot,
      destination: {
        name: cleanName,
        coords: destItem.coords,
        isPaid: !!destItem.isPaid,
        iconKey: destIconKey,
        kind: destItem.kind || 'Destination',
        floor: destFloor
      },
      transferElevator: {
        id: lift.id,
        name: lift.name,
        originCoords: lift.originCoords,
        destCoords: lift.destCoords,
        levels: lift.levels,
        isPaid: lift.isPaid,
        isDirect: lift.isDirect
      },
      leg1DistM: metersBetween(currentOriginSpot.coords, lift.originCoords),
      leg2DistM: metersBetween(lift.destCoords, destItem.coords),
      currentLeg: 1
    };

    setMultiFloorPlan(plan);
    setActiveElevator(null);
    if (selectedFloor !== originFloor) {
      skipStartResetRef.current = true;
      setSelectedFloor(originFloor);
    }
    setStartSpot(currentOriginSpot);
    setTargetDest({
      name: lift.name,
      iconKey: 'elevator',
      coords: lift.originCoords,
      isPaid: lift.isPaid,
      isElevator: true,
      levels: lift.levels
    });
    setIsFlipped(false);
    setIsHubCollapsed(true);
  };

  const handleBoardTransferLift = (planOverride) => {
    const plan = planOverride || multiFloorPlan;
    if (!plan) return;

    const fromFloor = formatFloor(plan.originFloor);
    const toFloor = formatFloor(plan.destFloor);
    setRidingMessage(t(lang, 'ridingLift', fromFloor, toFloor));
    setIsRidingCab(true);

    if (mapRef.current) {
      mapRef.current.easeTo({ pitch: 38, zoom: 17.8, duration: 350 });
    }

    setTimeout(() => {
      skipStartResetRef.current = true;
      setSelectedFloor(plan.destFloor);
      setStartSpot({
        name: `${toFloor} Lift Doors (${plan.transferElevator.name})`,
        coords: plan.transferElevator.destCoords,
        isPaid: plan.transferElevator.isPaid
      });
      setActiveElevator(null);
      setIsPeekingPuck(false);
      setPeekingLandmarkId(null);
      setMultiFloorPlan((prev) => (prev ? { ...prev, currentLeg: 2 } : null));
      setTargetDest({
        name: plan.destination.name,
        iconKey: plan.destination.iconKey,
        coords: plan.destination.coords,
        isPaid: plan.destination.isPaid,
        isElevator: false
      });
    }, 350);

    setTimeout(() => {
      setIsRidingCab(false);
      setRidingMessage(null);
    }, 900);
  };

  const handleSelectPlanLeg = (legNum) => {
    if (!multiFloorPlan) return;
    if (legNum === 2) {
      if (multiFloorPlan.currentLeg !== 2 || selectedFloor !== multiFloorPlan.destFloor) {
        handleBoardTransferLift(multiFloorPlan);
      }
      return;
    }
    if (legNum === 1 && (multiFloorPlan.currentLeg !== 1 || selectedFloor !== multiFloorPlan.originFloor)) {
      skipStartResetRef.current = true;
      setSelectedFloor(multiFloorPlan.originFloor);
      setStartSpot(multiFloorPlan.originStartSpot);
      setMultiFloorPlan((prev) => (prev ? { ...prev, currentLeg: 1 } : null));
      setTargetDest({
        name: multiFloorPlan.transferElevator.name,
        iconKey: 'elevator',
        coords: multiFloorPlan.transferElevator.originCoords,
        isPaid: multiFloorPlan.transferElevator.isPaid,
        isElevator: true,
        levels: multiFloorPlan.transferElevator.levels
      });
    }
  };

  const handleQuickStreetExit = () => {
    const streetExits = allFloorsDestinations.filter((d) => d.isExit);
    if (streetExits.length === 0) return;
    const refCoords = startSpot?.coords || [STATIONS[station].coords[1], STATIONS[station].coords[0]];
    const nearest = [...streetExits].sort(
      (a, b) => metersBetween(refCoords, a.coords) - metersBetween(refCoords, b.coords)
    )[0];
    startMultiFloorRoute(nearest);
  };

  const handleCopyShareLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const tmp = document.createElement('input');
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
      setShareToast(true);
      shareTimerRef.current = setTimeout(() => setShareToast(false), 2600);
    } catch {
      window.prompt('Copy shareable URL:', url);
    }
  };

  const applyDemoScenario = (sc) => {
    const targetStation = STATIONS[sc.station] ? sc.station : 'tokyo';
    const [stLat, stLon] = STATIONS[targetStation].coords;

    skipStartResetRef.current = true;
    setStation(targetStation);
    setSelectedOperator(sc.operator || STATIONS[targetStation].operators[0]);
    setSelectedFloor(sc.floor);
    setLoadoutMode(sc.loadout || 'all');
    setIsZenMode(Boolean(sc.zen));
    setActiveFilters([]);
    setActiveElevator(null);
    setMultiFloorPlan(null);
    setTargetDest(null);
    setShowRouteSteps(false);
    setEscapeActive(Boolean(sc.escape));
    setStartSpot({
      name: `${formatFloor(sc.floor)} Main Gate`,
      coords: [stLon - 0.0012, stLat + 0.00065],
      isPaid: Boolean(sc.startPaid)
    });
    setShowDemoModal(false);
    setIsFlipped(false);
    setIsHubCollapsed(true);

    if (sc.routeAction) {
      setPendingScenario({ ...sc, station: targetStation });
    } else {
      setPendingScenario(null);
    }
  };

  // Run the scenario's automated route once the target station's facility data is ready
  useEffect(() => {
    if (!pendingScenario || !data?.features?.length) return;
    if (station !== pendingScenario.station || selectedFloor !== pendingScenario.floor) return;

    const [stLat, stLon] = STATIONS[station].coords;
    const samplePt = data.features.find((f) => f.geometry?.type === 'Point')?.geometry?.coordinates;
    if (samplePt && (Math.abs(samplePt[1] - stLat) > 0.03 || Math.abs(samplePt[0] - stLon) > 0.03)) {
      return;
    }

    if (pendingScenario.routeAction === 'nearest-exit') {
      handleQuickStreetExit();
    } else if (pendingScenario.routeAction === 'oasis-escape') {
      startMultiFloorRoute({
        name: lang === 'ja' ? '1F 南口休憩スペース' : '1F South Plaza & Oasis',
        coords: [stLon, stLat - 0.00075],
        isPaid: false,
        floor: '0',
        iconKey: 'oasis',
        kind: 'Rest Oasis'
      });
    }

    if (pendingScenario.openSteps) {
      setShowRouteSteps(true);
    }
    setPendingScenario(null);
  }, [pendingScenario, data, station, selectedFloor, allFloorsDestinations, lang]);

  const handleMarkArrived = () => {
    if (!targetDest) return;
    const arrivedName = stripEmojiPrefix(targetDest.name);
    const arrivedCoords = targetDest.coords;
    const arrivedIsPaid = !!targetDest.isPaid;

    setStartSpot({
      name: arrivedName,
      coords: arrivedCoords,
      isPaid: arrivedIsPaid
    });
    setTargetDest(null);
    setMultiFloorPlan(null);
    setActiveElevator(null);
    setEscapeActive(false);
    setShowRouteSteps(false);
    setIsPeekingPuck(false);

    if (arrivalTimerRef.current) clearTimeout(arrivalTimerRef.current);
    setArrivalDestName(arrivedName);
    arrivalTimerRef.current = setTimeout(() => setArrivalDestName(null), 3400);

    mapRef.current?.easeTo({
      center: arrivedCoords,
      zoom: Math.max(mapRef.current.getZoom(), 17.35),
      duration: 550
    });
  };

  const {
    deckPolygons,
    deckOsmCorridors,
    deckTracks,
    deckGatePaths,
    deckWideGateNotches,
    deckElevatorShafts,
    deckElevatorCollars,
    deckCarLabels,
    activeFloorUsesOsm
  } = useMemo(() => {
    const stationInfo = STATIONS[station];
    const isAllMode = selectedFloor === 'ALL';
    const numericFloors = floorsToDisplay.map((f) => parseFloat(f));
    const midFloor = (Math.max(...numericFloors) + Math.min(...numericFloors)) / 2;
    const focusFloor = isAllMode ? midFloor : parseFloat(selectedFloor);

    const osmRooms = data?.osmRooms || [];
    const osmCorridors = data?.osmCorridors || [];

    const polygons = [];
    const corridors3d = [];
    const tracks = [];
    const gates = [];
    const wideNotches = [];
    const carLabels = [];
    let currentFloorOsm = false;

    const activeFloorElevators = (data?.features || [])
      .filter((f) => f.geometry.type === 'Point' && f.properties.isElevator && (isAllMode || f.properties.levels.includes(selectedFloor)))
      .map((f) => f.geometry.coordinates);

    floorsToDisplay.forEach((lvl) => {
      const floorNum = parseFloat(lvl);
      const isActive = isAllMode || lvl === selectedFloor;
      const isAdjacent = !isAllMode && Math.abs(floorNum - focusFloor) === 1;
      if (!isActive && !isAdjacent) return;

      const zBase = (floorNum - focusFloor) * FLOOR_SPACING_M;
      const floorOsmRooms = osmRooms.filter((r) => r.levels.includes(lvl));
      const floorOsmPaths = osmCorridors.filter((c) => c.levels.includes(lvl));
      const useRealOsm = floorOsmRooms.length >= 2 || (floorOsmRooms.length >= 1 && floorOsmPaths.length >= 2);

      if (lvl === selectedFloor && useRealOsm) currentFloorOsm = true;

      if (useRealOsm) {
        floorOsmRooms.forEach((room) => {
          const isZenCalmZone = room.isCorridor;
          let fillRgba;
          let lineRgba;

          if (!isActive) {
            fillRgba = hexToRgba(room.fillColor, 34);
            lineRgba = hexToRgba(getFloorColor(lvl), 70);
          } else if (isAllMode) {
            fillRgba = hexToRgba(room.fillColor, 185);
            lineRgba = hexToRgba(getFloorColor(lvl), 210);
          } else if (isZenMode && !isZenCalmZone) {
            fillRgba = hexToRgba('#131d2f', 120);
            lineRgba = hexToRgba('#1e293b', 160);
          } else {
            fillRgba = hexToRgba(room.fillColor, room.isPlatform ? 228 : 205);
            const strokeHex = isZenMode && isZenCalmZone ? '#22d3ee' : room.stroke;
            lineRgba = hexToRgba(strokeHex, 255);
          }

          polygons.push({
            ...room,
            floorLvl: lvl,
            isSlab: false,
            isGhost: !isActive,
            zBase,
            heightMeters: room.heightMeters,
            fillRgba,
            lineRgba,
            polygon3d: room.corners.map(([lon, lat]) => [lon, lat, zBase])
          });

          if (isActive && !isAllMode && room.isPlatform && room.corners.length >= 4) {
            const lons = room.corners.map((p) => p[0]);
            const lats = room.corners.map((p) => p[1]);
            const minLon = Math.min(...lons);
            const maxLon = Math.max(...lons);
            const minLat = Math.min(...lats);
            const maxLat = Math.max(...lats);
            const spanLon = maxLon - minLon;
            const spanLat = maxLat - minLat;
            if (Math.max(spanLon, spanLat) > 0.00045) {
              const isNS = spanLat >= spanLon;
              const carSlots = [
                { num: 1, t: 0.16 },
                { num: 4, t: 0.42 },
                { num: 7, t: 0.66 },
                { num: 10, t: 0.86 }
              ];
              let bestIdx = 1;
              let bestDist = Infinity;
              const slotCoords = carSlots.map((slot, idx) => {
                const cLon = isNS ? (minLon + maxLon) / 2 : minLon + spanLon * slot.t;
                const cLat = isNS ? minLat + spanLat * slot.t : (minLat + maxLat) / 2;
                activeFloorElevators.forEach(([eLon, eLat]) => {
                  const d = Math.hypot(cLon - eLon, cLat - eLat);
                  if (d < bestDist) {
                    bestDist = d;
                    bestIdx = idx;
                  }
                });
                return [cLon, cLat];
              });

              carSlots.forEach((slot, idx) => {
                const isNearLift = idx === bestIdx;
                carLabels.push({
                  id: `osm-car-${room.id}-${slot.num}`,
                  text: isNearLift ? `CAR ${slot.num} ★ LIFT` : `CAR ${slot.num}`,
                  position: [slotCoords[idx][0], slotCoords[idx][1], zBase + room.heightMeters + 1.2],
                  isNearLift
                });
              });
            }
          }
        });

        floorOsmPaths.forEach((corr) => {
          corridors3d.push({
            id: `${lvl}-${corr.id}`,
            name: corr.name,
            isGhost: !isActive,
            path: corr.path.map(([lon, lat]) => [lon, lat, zBase + 1.1]),
            color: !isActive
              ? hexToRgba(getFloorColor(lvl), 65)
              : isZenMode
              ? [34, 211, 238, 225]
              : [148, 163, 184, 210]
          });
        });
      } else {
        const layout = buildDetailedFloorLayout(stationInfo.coords, lvl, station);

        layout.rooms.forEach((room) => {
          const isZenCalmZone =
            room.isCorridor ||
            /oasis|lounge|terrace|rest|silver-bell|south-bridge/i.test(room.id);

          const heightMeters = room.isSlab ? 0.6 : Math.max(2.2, room.heightPx * 0.24);
          const zElev = room.isSlab ? zBase - 0.7 : zBase;

          let fillRgba;
          let lineRgba;

          if (!isActive) {
            fillRgba = hexToRgba(room.isSlab ? '#1e293b' : room.fillColor, room.isSlab ? 22 : 34);
            lineRgba = hexToRgba(getFloorColor(lvl), 70);
          } else if (isAllMode) {
            fillRgba = hexToRgba(room.isSlab ? '#0f172a' : room.fillColor, room.isSlab ? 75 : 190);
            lineRgba = hexToRgba(getFloorColor(lvl), 200);
          } else if (isZenMode && !isZenCalmZone) {
            fillRgba = hexToRgba(room.isSlab ? '#0b1220' : '#131d2f', room.isSlab ? 130 : 115);
            lineRgba = hexToRgba('#1e293b', 150);
          } else {
            fillRgba = hexToRgba(room.fillColor, room.isSlab ? 125 : room.isCorridor ? 210 : 230);
            const strokeHex = isZenMode && isZenCalmZone ? '#22d3ee' : (room.isPaid ? '#f472b6' : room.stroke);
            lineRgba = hexToRgba(strokeHex, 255);
          }

          polygons.push({
            ...room,
            floorLvl: lvl,
            isGhost: !isActive,
            zBase: zElev,
            heightMeters,
            fillRgba,
            lineRgba,
            polygon3d: room.corners.map(([lon, lat]) => [lon, lat, zElev])
          });

          if (isActive && !isZenMode && room.isTrack) {
            const c = room.corners;
            const zTrack = zBase + heightMeters + 0.25;
            const path = room.isTrack === 'NS'
              ? [[(c[0][0] + c[1][0]) / 2, c[0][1], zTrack], [(c[2][0] + c[3][0]) / 2, c[2][1], zTrack]]
              : [[c[0][0], (c[0][1] + c[3][1]) / 2, zTrack], [c[1][0], (c[1][1] + c[2][1]) / 2, zTrack]];
            tracks.push({ id: `${lvl}-${room.id}-track`, path });
          }

          if (isActive && !isAllMode && room.isTrack) {
            const c = room.corners;
            const minLon = Math.min(c[0][0], c[2][0]);
            const maxLon = Math.max(c[0][0], c[2][0]);
            const minLat = Math.min(c[0][1], c[2][1]);
            const maxLat = Math.max(c[0][1], c[2][1]);
            const midLon = (minLon + maxLon) / 2;
            const midLat = (minLat + maxLat) / 2;
            const carSlots = [
              { num: 1, t: 0.14 },
              { num: 4, t: 0.42 },
              { num: 7, t: 0.68 },
              { num: 10, t: 0.88 }
            ];

            let bestIdx = 1;
            let bestDist = Infinity;
            const slotCoords = carSlots.map((slot, idx) => {
              const pLon = room.isTrack === 'NS' ? midLon : minLon + (maxLon - minLon) * slot.t;
              const pLat = room.isTrack === 'NS' ? minLat + (maxLat - minLat) * slot.t : midLat;
              activeFloorElevators.forEach(([eLon, eLat]) => {
                const d = Math.hypot(pLon - eLon, pLat - eLat);
                if (d < bestDist) {
                  bestDist = d;
                  bestIdx = idx;
                }
              });
              return [pLon, pLat];
            });

            carSlots.forEach((slot, idx) => {
              const isNearLift = idx === bestIdx;
              carLabels.push({
                id: `bp-car-${lvl}-${room.id}-${slot.num}`,
                text: isNearLift ? `CAR ${slot.num} ★ LIFT` : `CAR ${slot.num}`,
                position: [slotCoords[idx][0], slotCoords[idx][1], zBase + heightMeters + 1.1],
                isNearLift
              });
            });
          }
        });

        if (isActive) {
          layout.gateBarriers.forEach((seg, idx) => {
            gates.push({
              id: `${lvl}-gate-${idx}`,
              path: seg.map(([lon, lat]) => [lon, lat, zBase + 3.2])
            });
            const midLon = (seg[0][0] + seg[1][0]) / 2;
            const midLat = (seg[0][1] + seg[1][1]) / 2;
            wideNotches.push({
              id: `${lvl}-wide-notch-${idx}`,
              position: [midLon, midLat, zBase + 4.0]
            });
          });
        }
      }
    });

    const shafts = [];
    const collars = [];
    if (data?.features) {
      data.features
        .filter((f) => f.geometry.type === 'Point' && f.properties.isElevator)
        .slice(0, 8)
        .forEach((elev) => {
          const lvls = (elev.properties.levels || [])
            .map((l) => parseFloat(l))
            .filter((n) => !Number.isNaN(n));
          if (lvls.length < 2) return;
          const minL = Math.min(...lvls);
          const maxL = Math.max(...lvls);
          const zBottom = (minL - focusFloor) * FLOOR_SPACING_M;
          const zTop = (maxL - focusFloor) * FLOOR_SPACING_M + 4;
          const [lon, lat] = elev.geometry.coordinates;
          shafts.push({
            id: elev.properties.id,
            name: elev.properties.name,
            position: [lon, lat, zBottom],
            elevation: Math.max(6, zTop - zBottom)
          });

          const servesActive = !isAllMode && elev.properties.levels.includes(selectedFloor);
          if (servesActive) {
            const access = getElevatorStreetAccess(elev.properties.levels);
            collars.push({
              id: `collar-${elev.properties.id}`,
              position: [lon, lat, 0.8],
              isDirect: access.isDirect
            });
          }
        });
    }

    return {
      deckPolygons: polygons,
      deckOsmCorridors: corridors3d,
      deckTracks: tracks,
      deckGatePaths: gates,
      deckWideGateNotches: wideNotches,
      deckElevatorShafts: shafts,
      deckElevatorCollars: collars,
      deckCarLabels: carLabels,
      activeFloorUsesOsm: currentFloorOsm || (isAllMode && osmRooms.length > 0)
    };
  }, [station, selectedFloor, floorsToDisplay, isZenMode, data]);

  useEffect(() => {
    if (skipStartResetRef.current) {
      skipStartResetRef.current = false;
      return;
    }
    const [lat, lon] = STATIONS[station].coords;
    setStartSpot({
      name: `${formatFloor(selectedFloor)} Main Gate`,
      coords: [lon - 0.0012, lat + 0.00065],
      isPaid: false
    });
    setIsPeekingPuck(false);
    setPeekingLandmarkId(null);
  }, [station, selectedFloor]);

  useEffect(() => {
    if (activeFilters.length > 0) {
      const firstMatch = pointFacilities.find((f) => f.properties.isFacility && activeFilters.includes(f.properties.category));
      if (firstMatch) {
        setMultiFloorPlan(null);
        setTargetDest({
          name: firstMatch.properties.name,
          icon: firstMatch.properties.icon,
          iconKey: resolveIconKey(firstMatch.properties),
          coords: firstMatch.geometry.coordinates,
          isPaid: firstMatch.properties.isPaidZone,
          isElevator: !!firstMatch.properties.isElevator,
          levels: firstMatch.properties.levels
        });
      }
    } else if (!escapeActive && !activeElevator && !multiFloorPlan) {
      setTargetDest(null);
    }
  }, [activeFilters, pointFacilities, escapeActive, activeElevator, multiFloorPlan]);

  const handleRideElevator = (targetLvl, elev) => {
    const fromFloor = formatFloor(selectedFloor);
    const toFloor = formatFloor(targetLvl);
    setRidingMessage(t(lang, 'ridingLift', fromFloor, toFloor));
    setIsRidingCab(true);

    if (mapRef.current) {
      mapRef.current.easeTo({ pitch: 38, zoom: 17.8, duration: 350 });
    }

    setTimeout(() => {
      skipStartResetRef.current = true;
      setSelectedFloor(targetLvl);
      setStartSpot({
        name: `${toFloor} Lift Doors`,
        coords: elev.coords,
        isPaid: elev.isPaid ?? true
      });
      setActiveElevator(null);
      setMultiFloorPlan(null);
      setIsPeekingPuck(false);
      setPeekingLandmarkId(null);

      if (data) {
        const stationCoords = STATIONS[station].coords;
        const nextFloorFacilities = data.features
          .filter((f) => f.geometry.type === 'Point' && f.properties.isFacility && !f.properties.isElevator && f.properties.levels.includes(targetLvl))
          .map((f) => ({
            ...f,
            geometry: { ...f.geometry, coordinates: getFloorAdjustedCoords(f, targetLvl, stationCoords) }
          }));
        const preferred = nextFloorFacilities.find((f) => activeFilters.includes(f.properties.category)) || nextFloorFacilities[0];
        if (preferred) {
          setTargetDest({
            name: preferred.properties.name,
            icon: preferred.properties.icon || '🌿',
            iconKey: resolveIconKey(preferred.properties),
            coords: preferred.geometry.coordinates,
            isPaid: getFacilityPaidStatus(preferred)
          });
        }
      }
    }, 350);

    setTimeout(() => {
      setIsRidingCab(false);
      setRidingMessage(null);
    }, 900);
  };

  const toggleFilter = (id) => {
    setActiveFilters((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const getBreathabilityStatus = (lvl) => {
    const n = parseFloat(lvl);
    const isBusy = stationDetail?.congestion?.busy_level === 'busy';
    const hasDelay = (stationDetail?.congestion?.live_delay_minutes || 0) > 0;
    if (n === -1 && (isBusy || hasDelay)) return 'busy';
    if (n === 0 && isBusy) return 'normal';
    return 'quiet';
  };

  useEffect(() => {
    const triggerRedraw = () => {
      const z = mapRef.current ? mapRef.current.getZoom() : 17.25;
      const nextTier = z >= 16.8 ? 'close' : z >= 16.0 ? 'mid' : 'far';
      setZoomTier((prev) => (prev === nextTier ? prev : nextTier));
      if (mapContainerRef.current) {
        const scale = Math.max(0.74, Math.min(1, 0.74 + ((z - 15.6) / 1.45) * 0.26));
        mapContainerRef.current.style.setProperty('--pin-scale', scale.toFixed(3));
      }
      setCameraTick((tVal) => tVal + 1);
    };

    const handleManualRotate = (e) => {
      if (e?.originalEvent) setIsHeadsUp(false);
    };

    if (!mapRef.current) {
      const [lat, lon] = STATIONS.tokyo.coords;
      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: DARK_VECTOR_BASEMAP,
        center: [lon, lat],
        zoom: 17.25,
        pitch: 56,
        bearing: -12,
        dragPan: true,
        antialias: true
      });
      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

      const overlay = new MapLibreOverlay({
        interleaved: false,
        effects: [DECK_LIGHTING_EFFECT],
        layers: []
      });
      map.addControl(overlay);

      mapRef.current = map;
      deckOverlayRef.current = overlay;
    }

    const map = mapRef.current;
    map.on('rotatestart', handleManualRotate);
    map.on('move', triggerRedraw);
    map.on('rotate', triggerRedraw);
    map.on('zoom', triggerRedraw);
    map.on('load', triggerRedraw);
    triggerRedraw();

    return () => {
      map.off('rotatestart', handleManualRotate);
      map.off('move', triggerRedraw);
      map.off('rotate', triggerRedraw);
      map.off('zoom', triggerRedraw);
      map.off('load', triggerRedraw);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const [lat, lon] = STATIONS[station].coords;
    const isAll = selectedFloor === 'ALL';
    const floorBearing = isAll ? -28 : parseFloat(selectedFloor) * 16 - 12;
    map.easeTo({
      center: [lon, lat],
      zoom: isAll ? 16.85 : 17.25,
      pitch: isAll ? 62 : 56,
      bearing: floorBearing,
      duration: 750
    });
  }, [station, selectedFloor]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleMapClick = (e) => {
      if (e.originalEvent?.target?.closest?.('.maplibregl-marker, .landmark-icon-chip, .landmark-dodged-pill, .room-dodged-pill, .edge-magnet-pill')) {
        return;
      }

      const tappedCoords = [e.lngLat.lng, e.lngLat.lat];

      let picked = null;
      try {
        picked = deckOverlayRef.current?.pickObject({
          x: e.point.x,
          y: e.point.y,
          radius: 4
        })?.object;
      } catch {
        picked = null;
      }

      if (picked && !picked.isGhost && !picked.isSlab && picked.name) {
        setStartSpot({
          name: stripEmojiPrefix(picked.name),
          coords: tappedCoords,
          isPaid: !!picked.isPaid
        });
      } else {
        setStartSpot({
          name: `${formatFloor(selectedFloor)} Concourse`,
          coords: tappedCoords,
          isPaid: false
        });
      }

      triggerPuckPeek();
    };

    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [selectedFloor]);

  const { activeRoutePoints, icGateCrossCoord, routeBreadcrumbs, floorLandmarksGeo, headingSummary } = useMemo(() => {
    const [stLat, stLon] = STATIONS[station].coords;
    const floorKey = selectedFloor === 'ALL' ? '0' : selectedFloor;
    const allFloorLandmarks = (STATION_LANDMARKS[station]?.[floorKey] || []).map((lm) => ({
      ...lm,
      ...splitEmojiLabel(lm.name),
      coords: [stLon + lm.offset[0], stLat + lm.offset[1]]
    }));

    if (!startSpot || !targetDest) {
      return {
        activeRoutePoints: null,
        icGateCrossCoord: null,
        routeBreadcrumbs: [],
        floorLandmarksGeo: allFloorLandmarks,
        headingSummary: null
      };
    }

    const [sLon, sLat] = startSpot.coords;
    const [tLon, tLat] = targetDest.coords;
    const directDist = Math.hypot(tLon - sLon, tLat - sLat);

    let pts;
    let gateCoord = null;
    const crossesGate = startSpot.isPaid !== targetDest.isPaid;

    if (directDist < 0.00072) {
      pts = [
        [sLon, sLat],
        [tLon, sLat],
        [tLon, tLat]
      ];
      if (crossesGate) gateCoord = [(sLon + tLon) / 2, sLat];
    } else {
      const safeCorridorLat = (sLat + tLat) / 2 >= stLat ? stLat + 0.00068 : stLat - 0.00068;
      pts = [
        [sLon, sLat],
        [sLon, safeCorridorLat],
        [tLon, safeCorridorLat],
        [tLon, tLat]
      ];
      if (crossesGate) gateCoord = [(sLon + tLon) / 2, safeCorridorLat];
    }

    const dx = tLon - sLon;
    const dy = tLat - sLat;
    const routeLenSq = dx * dx + dy * dy || 1e-10;

    const truePathLandmarks = allFloorLandmarks
      .map((lm) => {
        const dist = distToPolyline(lm.coords, pts);
        const progress = ((lm.coords[0] - sLon) * dx + (lm.coords[1] - sLat) * dy) / routeLenSq;
        return { ...lm, dist, progress };
      })
      .filter((lm) => lm.dist < 0.00048 && lm.progress >= -0.1 && lm.progress <= 1.15)
      .sort((a, b) => a.progress - b.progress)
      .slice(0, 3);

    return {
      activeRoutePoints: pts,
      icGateCrossCoord: gateCoord,
      routeBreadcrumbs: truePathLandmarks,
      floorLandmarksGeo: allFloorLandmarks,
      headingSummary: getLocalizedHeading(startSpot.coords, targetDest.coords, station, lang)
    };
  }, [startSpot, targetDest, station, selectedFloor, lang]);

  const routeGuidance = useMemo(() => {
    if (!startSpot || !targetDest) return null;

    const isBusyNow = stationDetail?.congestion?.busy_level === 'busy';
    const activeLegM = activeRoutePoints
      ? polylineDistanceMeters(activeRoutePoints)
      : metersBetween(startSpot.coords, targetDest.coords);
    const crossesGateNow = startSpot.isPaid !== targetDest.isPaid;
    const gateCueLabel =
      loadoutMode === 'stroller' || loadoutMode === 'wheelchair'
        ? t(lang, 'passWideGate')
        : t(lang, 'passIcGate');
    const gateDirLabel = startSpot.isPaid ? t(lang, 'exitPaid') : t(lang, 'enterPaid');

    if (multiFloorPlan) {
      const floorSpan = Math.max(
        1,
        Math.abs(parseFloat(multiFloorPlan.destFloor) - parseFloat(multiFloorPlan.originFloor))
      );
      const leg1M = multiFloorPlan.currentLeg === 1 ? activeLegM : multiFloorPlan.leg1DistM;
      const leg2M = multiFloorPlan.currentLeg === 2 ? activeLegM : multiFloorPlan.leg2DistM;
      const remainingM = multiFloorPlan.currentLeg === 1 ? leg1M + leg2M : leg2M;
      const remainingFloors = multiFloorPlan.currentLeg === 1 ? floorSpan : 0;

      const rawMetrics = estimateRouteMetrics({
        walkMeters: remainingM,
        loadoutMode,
        floorChange: remainingFloors,
        crossesGate: crossesGateNow,
        isBusy: isBusyNow
      });
      const metrics = {
        ...rawMetrics,
        etaLabel: getLocalizedEta(rawMetrics.totalSec, rawMetrics.etaLabel, lang),
        paceLabel: getLocalizedPace(loadoutMode, rawMetrics.paceLabel, lang)
      };

      const steps = [
        {
          id: 'mf-step-1',
          iconKey: 'compass',
          status: multiFloorPlan.currentLeg > 1 ? 'done' : 'active',
          text:
            multiFloorPlan.currentLeg === 1 && headingSummary
              ? `${headingSummary}${t(lang, 'toSuffix', multiFloorPlan.transferElevator.name, leg1M)}`
              : t(lang, 'walkToLift', formatFloor(multiFloorPlan.originFloor), multiFloorPlan.transferElevator.name, leg1M)
        }
      ];

      if (multiFloorPlan.currentLeg === 1 && crossesGateNow) {
        steps.push({
          id: 'mf-gate-1',
          iconKey: 'gate',
          status: 'active',
          text: `${gateCueLabel} (${gateDirLabel})`
        });
      }

      steps.push({
        id: 'mf-step-lift',
        iconKey: 'elevator',
        status: multiFloorPlan.currentLeg > 1 ? 'done' : 'upcoming',
        text: t(
          lang,
          'rideLiftStep',
          multiFloorPlan.transferElevator.name,
          formatFloor(multiFloorPlan.originFloor),
          formatFloor(multiFloorPlan.destFloor),
          multiFloorPlan.transferElevator.isDirect
        )
      });

      if (multiFloorPlan.currentLeg === 2 && crossesGateNow) {
        steps.push({
          id: 'mf-gate-2',
          iconKey: 'gate',
          status: 'active',
          text: `${gateCueLabel} (${gateDirLabel})`
        });
      }

      if (routeBreadcrumbs.length > 0) {
        steps.push({
          id: 'mf-signs',
          iconKey: 'landmark',
          status: 'active',
          text: t(lang, 'followSigns', routeBreadcrumbs.map((lm) => `${lm.ja} (${lm.label})`).join(' → '))
        });
      }

      steps.push({
        id: 'mf-step-2',
        iconKey: 'check',
        status: multiFloorPlan.currentLeg === 2 ? 'active' : 'upcoming',
        text: t(lang, 'arriveMultiStep', multiFloorPlan.destination.name, formatFloor(multiFloorPlan.destFloor), leg2M)
      });

      return { metrics, steps, leg1M, leg2M, crossesGateNow };
    }

    const rawMetrics = estimateRouteMetrics({
      walkMeters: activeLegM,
      loadoutMode,
      floorChange: 0,
      crossesGate: crossesGateNow,
      isBusy: isBusyNow
    });
    const metrics = {
      ...rawMetrics,
      etaLabel: getLocalizedEta(rawMetrics.totalSec, rawMetrics.etaLabel, lang),
      paceLabel: getLocalizedPace(loadoutMode, rawMetrics.paceLabel, lang)
    };

    const steps = [
      {
        id: 'sf-walk',
        iconKey: 'compass',
        status: 'active',
        text: headingSummary
          ? `${headingSummary}${t(lang, 'stepFreeWalkSuffix', activeLegM)}`
          : t(lang, 'walkSimpleStep', activeLegM, stripEmojiPrefix(targetDest.name))
      }
    ];

    if (crossesGateNow) {
      steps.push({
        id: 'sf-gate',
        iconKey: 'gate',
        status: 'active',
        text: `${gateCueLabel} (${gateDirLabel})`
      });
    }

    if (routeBreadcrumbs.length > 0) {
      steps.push({
        id: 'sf-signs',
        iconKey: 'landmark',
        status: 'active',
        text: t(lang, 'followSigns', routeBreadcrumbs.map((lm) => `${lm.ja} (${lm.label})`).join(' → '))
      });
    }

    steps.push({
      id: 'sf-arrive',
      iconKey: 'check',
      status: 'upcoming',
      text: t(lang, 'arriveSimpleStep', stripEmojiPrefix(targetDest.name))
    });

    return { metrics, steps, leg1M: activeLegM, leg2M: 0, crossesGateNow };
  }, [startSpot, targetDest, activeRoutePoints, multiFloorPlan, loadoutMode, headingSummary, routeBreadcrumbs, stationDetail, lang]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isHeadsUp || !activeRoutePoints || activeRoutePoints.length < 2) return;

    const origin = activeRoutePoints[0];
    const nextTurn =
      activeRoutePoints.find((pt) => Math.hypot(pt[0] - origin[0], pt[1] - origin[1]) > 0.00012) ||
      activeRoutePoints[activeRoutePoints.length - 1];

    const rawTarget = getRouteBearing(origin, nextTurn);
    const current = map.getBearing();
    const shortestBearing = current + ((((rawTarget - current) % 360) + 540) % 360) - 180;

    map.easeTo({
      center: origin,
      bearing: shortestBearing,
      pitch: 60,
      duration: 650
    });
  }, [isHeadsUp, activeRoutePoints]);

  const activeTransferLiftId = multiFloorPlan?.transferElevator?.id || null;

  useEffect(() => {
    const overlay = deckOverlayRef.current;
    if (!overlay) return;

    const [stLat, stLon] = STATIONS[station].coords;
    const route3d = activeRoutePoints
      ? activeRoutePoints.map(([lon, lat]) => [lon, lat, 9.5])
      : null;

    const wideGateBoost = loadoutMode === 'stroller' || loadoutMode === 'wheelchair';

    const layers = [
      ...(isZenMode ? [
        new PolygonLayer({
          id: 'zen-city-veil',
          data: [{ polygon: rect(stLon - 0.015, stLat - 0.015, stLon + 0.015, stLat + 0.015).map(([lo, la]) => [lo, la, -1.5]) }],
          filled: true,
          stroked: false,
          getPolygon: (d) => d.polygon,
          getFillColor: [4, 8, 17, 170]
        })
      ] : []),

      new PolygonLayer({
        id: 'station-rooms-3d',
        data: deckPolygons,
        extruded: true,
        wireframe: true,
        stroked: true,
        filled: true,
        material: DECK_MATERIAL,
        pickable: true,
        autoHighlight: true,
        highlightColor: [56, 189, 248, 95],
        getPolygon: (d) => d.polygon3d,
        getElevation: (d) => d.heightMeters,
        getFillColor: (d) => d.fillRgba,
        getLineColor: (d) => d.lineRgba,
        lineWidthMinPixels: 1.5
      }),

      ...(deckOsmCorridors.length > 0 ? [
        new PathLayer({
          id: 'osm-corridors-3d',
          data: deckOsmCorridors,
          pickable: true,
          getPath: (d) => d.path,
          getColor: (d) => d.color,
          getWidth: 4.5,
          widthMinPixels: 4,
          capRounded: true,
          jointRounded: true
        })
      ] : []),

      new PathLayer({
        id: 'station-tracks-3d',
        data: deckTracks,
        getPath: (d) => d.path,
        getColor: [224, 242, 254, 190],
        getWidth: 1.4,
        widthMinPixels: 2
      }),

      new PathLayer({
        id: 'station-gates-3d',
        data: deckGatePaths,
        getPath: (d) => d.path,
        getColor: [236, 72, 153, 240],
        getWidth: 2.2,
        widthMinPixels: 3.5
      }),

      ...(deckWideGateNotches.length > 0 ? [
        new ScatterplotLayer({
          id: 'wide-gate-notches-3d',
          data: deckWideGateNotches,
          getPosition: (d) => d.position,
          getRadius: wideGateBoost ? 6.5 : 4.8,
          radiusMinPixels: wideGateBoost ? 9 : 6,
          getFillColor: [250, 204, 21, wideGateBoost ? 245 : 195],
          getLineColor: [56, 189, 248, 255],
          stroked: true,
          lineWidthMinPixels: 2.5
        })
      ] : []),

      new ColumnLayer({
        id: 'elevator-shafts-3d',
        data: deckElevatorShafts,
        diskResolution: 14,
        radius: activeTransferLiftId ? 4.2 : 3.4,
        extruded: true,
        material: DECK_MATERIAL,
        getPosition: (d) => d.position,
        getElevation: (d) => d.elevation,
        getFillColor: (d) =>
          d.id === activeTransferLiftId
            ? [16, 235, 175, 225]
            : [56, 189, 248, selectedFloor === 'ALL' ? 190 : 110],
        getLineColor: (d) =>
          d.id === activeTransferLiftId
            ? [255, 255, 255, 255]
            : [186, 230, 253, 230],
        stroked: true,
        updateTriggers: {
          getFillColor: [selectedFloor, activeTransferLiftId],
          getLineColor: [activeTransferLiftId]
        }
      }),

      ...(deckElevatorCollars.length > 0 ? [
        new ScatterplotLayer({
          id: 'elevator-floor-collars-3d',
          data: deckElevatorCollars,
          getPosition: (d) => d.position,
          getRadius: 8.5,
          radiusMinPixels: 13,
          stroked: true,
          filled: true,
          getFillColor: (d) => (d.isDirect ? [16, 185, 129, 75] : [245, 158, 11, 70]),
          getLineColor: (d) => (d.isDirect ? [52, 211, 153, 255] : [251, 191, 36, 255]),
          lineWidthMinPixels: 3
        })
      ] : []),

      ...(showLabels && deckCarLabels.length > 0 ? [
        new TextLayer({
          id: 'platform-car-numbers-3d',
          data: deckCarLabels,
          getPosition: (d) => d.position,
          getText: (d) => d.text,
          characterSet: 'auto',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          billboard: true,
          sizeUnits: 'pixels',
          getSize: (d) => (d.isNearLift ? 11 : 9.5),
          getColor: (d) => (d.isNearLift ? [103, 232, 249, 255] : [226, 232, 240, 195]),
          background: true,
          getBackgroundColor: (d) => (d.isNearLift ? [8, 51, 68, 215] : [15, 23, 42, 145]),
          backgroundPadding: [5, 2]
        })
      ] : []),

      ...(route3d ? [
        new PathLayer({
          id: 'route-base-3d',
          data: [{ path: route3d }],
          getPath: (d) => d.path,
          getColor: [14, 165, 233, 120],
          getWidth: 5.5,
          widthMinPixels: 8,
          capRounded: true,
          jointRounded: true
        }),
        new ScatterplotLayer({
          id: 'route-dest-beacon-3d',
          data: [{ position: route3d[route3d.length - 1] }],
          getPosition: (d) => d.position,
          getRadius: 6,
          radiusMinPixels: 10,
          getFillColor: [16, 185, 129, 130],
          getLineColor: [255, 255, 255, 255],
          stroked: true,
          lineWidthMinPixels: 2.5
        })
      ] : [])
    ];

    baseLayersRef.current = layers;
    overlay.setProps({ layers });
  }, [
    deckPolygons,
    deckOsmCorridors,
    deckTracks,
    deckGatePaths,
    deckWideGateNotches,
    deckElevatorShafts,
    deckElevatorCollars,
    deckCarLabels,
    activeRoutePoints,
    activeTransferLiftId,
    selectedFloor,
    isZenMode,
    station,
    showLabels,
    loadoutMode
  ]);

  useEffect(() => {
    const overlay = deckOverlayRef.current;
    if (!overlay || !activeRoutePoints) return;

    const route3d = activeRoutePoints.map(([lon, lat]) => [lon, lat, 10.0]);
    const tripData = buildTripData(route3d);
    let animId;
    const startTs = performance.now();

    const animate = (now) => {
      const elapsedSec = (now - startTs) / 1000;
      const currentTime = (elapsedSec * 52) % 140;

      const tripLayer = new TripsLayer({
        id: 'route-trips-3d',
        data: tripData,
        getPath: (d) => d.path,
        getTimestamps: (d) => d.timestamps,
        getColor: [0, 242, 254],
        opacity: 0.95,
        widthMinPixels: 6,
        capRounded: true,
        jointRounded: true,
        fadeTrail: true,
        trailLength: 48,
        currentTime
      });

      overlay.setProps({ layers: [...baseLayersRef.current, tripLayer] });
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animId);
      if (deckOverlayRef.current) {
        deckOverlayRef.current.setProps({ layers: baseLayersRef.current });
      }
    };
  }, [activeRoutePoints, deckPolygons, deckOsmCorridors, activeTransferLiftId, isZenMode, selectedFloor, loadoutMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (showLabels && zoomTier !== 'far') {
      exitBadges.forEach((ex) => {
        const cleanExitName = stripEmojiPrefix(ex.text);
        const cleanExitJa = ex.textJa || '';
        if (
          startSpot?.name === ex.text ||
          startSpot?.name === cleanExitName ||
          (cleanExitJa && startSpot?.name === cleanExitJa)
        ) return;

        const isExitTarget =
          targetDest?.name === cleanExitName ||
          (cleanExitJa && targetDest?.name === cleanExitJa);
        const primaryLabel = lang === 'ja' && cleanExitJa ? cleanExitJa : cleanExitName;
        const secondaryLabel = lang === 'ja' ? cleanExitName : cleanExitJa;

        const el = document.createElement('div');
        el.className = 'jis-exit-marker';
        el.style.zIndex = isExitTarget ? '520' : '20';
        el.innerHTML = `
          <div class="jis-exit-badge ${zoomTier === 'mid' ? 'compact' : ''} ${isExitTarget ? 'is-target' : ''}">
            <span class="jis-exit-icon">${getFacilitySvgMarkup('exit', zoomTier === 'mid' ? 12 : 14, 2.3)}</span>
            <span class="jis-exit-stack">
              <span class="jis-exit-name">${primaryLabel}</span>
              ${zoomTier === 'close' && secondaryLabel ? `<span class="jis-exit-sub">${secondaryLabel}</span>` : ''}
            </span>
            ${zoomTier === 'close' ? `<span class="zone-pill-mini ${ex.isPaid ? 'paid' : 'free'}">${ex.isPaid ? t(lang, 'paidShort') : t(lang, 'freeShort')}</span>` : ''}
          </div>
        `;
        el.onclick = (e) => {
          e.stopPropagation();
          setStartSpot({
            name: lang === 'ja' && cleanExitJa ? cleanExitJa : cleanExitName,
            coords: ex.coords,
            isPaid: ex.isPaid
          });
          setIsPeekingPuck(false);
        };
        const m = new maplibregl.Marker({ element: el }).setLngLat(ex.coords).addTo(map);
        markersRef.current.push(m);
      });
    }

    const renderSingleFacility = (fac) => {
      const [lon, lat] = fac.geometry.coordinates;
      const isSonar = fac.properties.isSonar;
      const sonarClass = fac.properties.sonarType === 'crowded' ? 'sonar-crowded' : 'sonar-oasis';
      const isPlannedLift =
        multiFloorPlan?.currentLeg === 1 &&
        fac.properties.id === multiFloorPlan.transferElevator?.id;
      const isTarget =
        targetDest?.name === fac.properties.name ||
        targetDest?.name === stripEmojiPrefix(fac.properties.name) ||
        isPlannedLift;
      const kind = fac.properties.kind || '';
      const cat = fac.properties.category || '';
      const isEscalator = kind === 'Escalator';
      const isElevator = !!fac.properties.isElevator;

      const dimmedByZen = isZenMode && isEscalator;
      const dimmedByLoadout =
        (loadoutMode === 'stroller' && isEscalator) ||
        (loadoutMode === 'wheelchair' && isEscalator) ||
        (loadoutMode === 'luggage' && cat === 'baby');
      const isDimmed = dimmedByZen || dimmedByLoadout;
      const isStrictBlocked = (isZenMode || loadoutMode === 'wheelchair') && isEscalator;

      const semanticClass = getPinSemanticClass(fac);
      const streetAccess = isElevator ? getElevatorStreetAccess(fac.properties.levels) : null;
      const showMicroDot = isElevator && (zoomTier === 'close' || isTarget);
      const microDotHtml = showMicroDot
        ? `<span class="pin-zone-microdot ${fac.properties.isPaidZone ? 'paid' : 'free'}" title="${fac.properties.isPaidZone ? t(lang, 'icPaidFull') : t(lang, 'freeFull')}">${fac.properties.isPaidZone ? t(lang, 'paidShort') : t(lang, 'freeShort')}</span>`
        : '';

      const el = document.createElement('div');
      el.style.zIndex = isTarget ? '500' : '100';
      el.style.opacity = isDimmed ? '0.22' : '1';
      el.style.pointerEvents = isStrictBlocked ? 'none' : 'auto';
      el.title = isPlannedLift
        ? t(lang, 'boardLiftTooltip', fac.properties.name, formatFloor(multiFloorPlan.destFloor))
        : streetAccess
        ? `${fac.properties.name} • ${stripEmojiPrefix(streetAccess.label)} (${fac.properties.isPaidZone ? t(lang, 'icPaidFull') : t(lang, 'freeFull')})`
        : `${fac.properties.name}${isEscalator ? ` (${t(lang, 'cautionStroller')})` : ''}`;

      const iconSvg = getFacilitySvgMarkup(
        resolveIconKey(fac.properties),
        isSonar ? PIN_ICON_CONFIG.sonarPinSize : PIN_ICON_CONFIG.mapPinSize
      );
      el.innerHTML = isSonar
        ? `<div class="sonar-wrapper ${sonarClass}"><div class="sonar-ring"></div><div class="sonar-core">${iconSvg}</div></div>`
        : `<div class="pin-shell"><div class="depth-ring-pin ${semanticClass} ${isTarget ? 'pin-target' : ''}">${iconSvg}</div>${microDotHtml}</div>`;

      el.onclick = (e) => {
        if (fac.properties.sonarType === 'crowded') return;
        e.stopPropagation();

        if (isPlannedLift) {
          handleBoardTransferLift(multiFloorPlan);
          return;
        }

        setMultiFloorPlan(null);
        setTargetDest({
          name: fac.properties.name,
          icon: fac.properties.icon || '🌿',
          iconKey: resolveIconKey(fac.properties),
          coords: [lon, lat],
          isPaid: fac.properties.isPaidZone,
          isElevator,
          levels: fac.properties.levels
        });
        if (isElevator) {
          setActiveElevator({
            name: fac.properties.name,
            coords: [lon, lat],
            levels: fac.properties.levels,
            isPaid: fac.properties.isPaidZone
          });
        } else {
          setActiveElevator(null);
        }
      };

      const marker = new maplibregl.Marker({ element: el, draggable: false }).setLngLat([lon, lat]).addTo(map);
      markersRef.current.push(marker);
    };

    if (zoomTier === 'close') {
      pointFacilities.forEach(renderSingleFacility);
    } else {
      const clusterRadiusPx = zoomTier === 'far' ? 96 : 56;
      const clusterable = [];

      pointFacilities.forEach((fac) => {
        const isTarget =
          targetDest?.name === fac.properties.name ||
          (multiFloorPlan?.currentLeg === 1 && fac.properties.id === multiFloorPlan.transferElevator?.id);
        if (isTarget) {
          renderSingleFacility(fac);
        } else {
          const pt = map.project(fac.geometry.coordinates);
          clusterable.push({ fac, x: pt.x, y: pt.y, visited: false });
        }
      });

      clusterable.forEach((item) => {
        if (item.visited) return;
        item.visited = true;
        const group = [item];

        clusterable.forEach((other) => {
          if (other.visited) return;
          if (Math.hypot(other.x - item.x, other.y - item.y) <= clusterRadiusPx) {
            other.visited = true;
            group.push(other);
          }
        });

        if (group.length === 1) {
          renderSingleFacility(group[0].fac);
        } else {
          const avgLon = group.reduce((sum, g) => sum + g.fac.geometry.coordinates[0], 0) / group.length;
          const avgLat = group.reduce((sum, g) => sum + g.fac.geometry.coordinates[1], 0) / group.length;
          const el = document.createElement('div');
          el.className = 'facility-cluster-marker';
          el.style.zIndex = '180';
          el.title = t(lang, 'clusterTooltip', group.length);
          el.innerHTML = `
            <div class="facility-cluster-pin">
              <span class="cluster-icon">${getFacilitySvgMarkup('elevator', 15, 2.2)}</span>
              <span class="cluster-count">${group.length}</span>
              <span class="cluster-hint">${t(lang, 'zoomHint')}</span>
            </div>
          `;
          el.onclick = (e) => {
            e.stopPropagation();
            map.easeTo({ center: [avgLon, avgLat], zoom: 17.35, duration: 550 });
          };
          const m = new maplibregl.Marker({ element: el, draggable: false }).setLngLat([avgLon, avgLat]).addTo(map);
          markersRef.current.push(m);
        }
      });
    }

    if (icGateCrossCoord) {
      const gateWrapper = document.createElement('div');
      gateWrapper.style.zIndex = '8000';
      gateWrapper.style.pointerEvents = 'none';
      gateWrapper.innerHTML = `<div class="wide-ic-gate-badge"><span class="inline-svg-icon" style="width:13px;height:13px;">${getFacilitySvgMarkup('gate', 13, 2.1)}</span><span>${t(lang, 'wideStrollerGate')}</span></div>`;
      const m = new maplibregl.Marker({ element: gateWrapper, draggable: false })
        .setLngLat(icGateCrossCoord)
        .addTo(map);
      markersRef.current.push(m);
    }

    if (startSpot) {
      const puckEl = document.createElement('div');
      puckEl.className = 'apple-puck-wrapper';
      puckEl.style.zIndex = '9999';
      puckEl.title = t(lang, 'youAreHere');

      const zoneBadge = startSpot.isPaid
        ? `<span class="zone-pill-mini paid">${t(lang, 'paidZone')}</span>`
        : `<span class="zone-pill-mini free">${t(lang, 'freeShort')}</span>`;

      puckEl.innerHTML = `
        ${isPeekingPuck ? `<div class="ghost-peek-bubble"><span>${getLocalizedStartSpotName(stripEmojiPrefix(startSpot.name), lang)}</span>${zoneBadge}</div>` : ''}
        <div class="apple-puck-halo"></div>
        <div class="apple-puck-dot"></div>
      `;

      puckEl.onclick = (e) => {
        e.stopPropagation();
        if (isPeekingPuck) {
          if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
          setIsPeekingPuck(false);
        } else {
          triggerPuckPeek();
        }
      };

      const m = new maplibregl.Marker({ element: puckEl, draggable: false }).setLngLat(startSpot.coords).addTo(map);
      markersRef.current.push(m);
    }
  }, [exitBadges, pointFacilities, selectedFloor, showLabels, startSpot, targetDest, multiFloorPlan, icGateCrossCoord, isPeekingPuck, isZenMode, loadoutMode, zoomTier, lang]);

  const projectPt = (lon, lat) => {
    if (!mapRef.current) return { x: -1000, y: -1000 };
    return mapRef.current.project([lon, lat]);
  };

  const { placedSideSigns, placedRoomLabels, placedLandmarks, edgeMagnets } = useMemo(() => {
    if (!mapRef.current) {
      return { placedSideSigns: [], placedRoomLabels: [], placedLandmarks: [], edgeMagnets: [] };
    }

    const w = mapContainerRef.current?.clientWidth || window.innerWidth || 1000;
    const h = mapContainerRef.current?.clientHeight || window.innerHeight || 750;
    const zoom = mapRef.current.getZoom();
    const isMobile = w < 640;
    const rightSafeEdge = isMobile ? w - 58 : w - 84;

    const occupied = [];
    const reserve = (cx, cy, bw, bh) => {
      occupied.push({ x1: cx - bw / 2, y1: cy - bh / 2, x2: cx + bw / 2, y2: cy + bh / 2 });
    };

    if (startSpot) {
      const p = projectPt(startSpot.coords[0], startSpot.coords[1]);
      reserve(p.x, p.y, 46, 46);
    }
    pointFacilities.forEach((f) => {
      const p = projectPt(f.geometry.coordinates[0], f.geometry.coordinates[1]);
      reserve(p.x, p.y, 46, 46);
    });
    if (icGateCrossCoord) {
      const p = projectPt(icGateCrossCoord[0], icGateCrossCoord[1]);
      reserve(p.x, p.y, 175, 34);
    }
    if (showLabels) {
      exitBadges.forEach((ex) => {
        const p = projectPt(ex.coords[0], ex.coords[1]);
        reserve(p.x, p.y, 154, 30);
      });
    }

    const dynamicSides = [];
    if (showLabels && sideSigns.length > 0 && zoom >= 14.8) {
      const projected = sideSigns.map((s) => ({ ...s, p: projectPt(s.coords[0], s.coords[1]) }));
      const leftMostId = projected.reduce((a, b) => (a.p.x <= b.p.x ? a : b)).id;

      projected.forEach((s) => {
        const isLeft = projected.length >= 2 ? s.id === leftMostId : s.p.x < w / 2;
        const clampedX = Math.max(88, Math.min(rightSafeEdge - 84, s.p.x));
        const clampedY = Math.max(105, Math.min(h - 210, s.p.y));
        reserve(clampedX, clampedY, 178, 32);
        dynamicSides.push({
          ...s,
          x: clampedX,
          y: clampedY,
          isLeft
        });
      });
    }

    const onRouteIds = new Set(routeBreadcrumbs.map((lm) => lm.id));
    const orderedLandmarks = [...floorLandmarksGeo].sort((a, b) => {
      const aPrio = (peekingLandmarkId === a.id ? 2 : 0) + (onRouteIds.has(a.id) ? 1 : 0);
      const bPrio = (peekingLandmarkId === b.id ? 2 : 0) + (onRouteIds.has(b.id) ? 1 : 0);
      return bPrio - aPrio;
    });

    const placedLms = [];
    if (showLabels || routeBreadcrumbs.length > 0) {
      orderedLandmarks.forEach((lm) => {
        const isOnRoute = onRouteIds.has(lm.id);
        const isPeeking = peekingLandmarkId === lm.id;
        if (zoom < 16.55 && !isOnRoute && !isPeeking) return;
        if (isZenMode && !isOnRoute && !isPeeking) return;
        if (!showLabels && !isOnRoute) return;

        const anchor = projectPt(lm.coords[0], lm.coords[1]);
        const ax = anchor.x;
        const ay = anchor.y - 14;
        if (ax < 24 || ax > rightSafeEdge || ay < 95 || ay > h - 195) return;

        const wantsPill = isPeeking || (isOnRoute && zoom >= 16.8);
        const estPillW = isPeeking ? 250 : Math.min(220, Math.max(135, lm.label.length * 6.5 + 62));
        const pillH = isPeeking ? 40 : 34;

        if (wantsPill) {
          const candidates = [
            { x: ax, y: ay - 30 },
            { x: ax, y: ay + 34 },
            { x: ax + estPillW / 2 + 16, y: ay },
            { x: ax - estPillW / 2 - 16, y: ay },
            { x: ax + estPillW / 2 + 10, y: ay - 36 },
            { x: ax - estPillW / 2 - 10, y: ay - 36 }
          ];

          const cleanSpot = candidates.find((c) => {
            const box = { x1: c.x - estPillW / 2, y1: c.y - pillH / 2, x2: c.x + estPillW / 2, y2: c.y + pillH / 2 };
            if (box.x1 < 12 || box.x2 > rightSafeEdge || box.y1 < 98 || box.y2 > h - 195) return false;
            return !occupied.some((o) => boxesOverlap(box, o, 6));
          });

          if (cleanSpot) {
            reserve(cleanSpot.x, cleanSpot.y, estPillW, pillH);
            placedLms.push({
              ...lm,
              isOnRoute,
              isPeeking,
              mode: 'pill',
              ax,
              ay,
              x: cleanSpot.x,
              y: cleanSpot.y,
              dodged: Math.hypot(cleanSpot.x - ax, cleanSpot.y - ay) > 18
            });
            return;
          }
        }

        const iconSize = isOnRoute ? 32 : 28;
        const microOffsets = [
          { x: ax, y: ay },
          { x: ax + 26, y: ay - 16 },
          { x: ax - 26, y: ay - 16 },
          { x: ax + 26, y: ay + 18 },
          { x: ax - 26, y: ay + 18 },
          { x: ax, y: ay - 30 }
        ];
        const cleanIcon = microOffsets.find((c) => {
          const box = { x1: c.x - iconSize / 2, y1: c.y - iconSize / 2, x2: c.x + iconSize / 2, y2: c.y + iconSize / 2 };
          if (box.x1 < 12 || box.x2 > rightSafeEdge) return false;
          return !occupied.some((o) => boxesOverlap(box, o, 4));
        });

        if (cleanIcon) {
          reserve(cleanIcon.x, cleanIcon.y, iconSize, iconSize);
          placedLms.push({
            ...lm,
            isOnRoute,
            isPeeking,
            mode: 'icon',
            ax,
            ay,
            x: cleanIcon.x,
            y: cleanIcon.y,
            dodged: Math.hypot(cleanIcon.x - ax, cleanIcon.y - ay) > 14
          });
        }
      });
    }

    const placedRooms = [];
    if (showLabels && !isZenMode && selectedFloor !== 'ALL' && !activeFloorUsesOsm && zoom >= 16.65) {
      roomLabels.forEach((lbl) => {
        if (startSpot?.name === lbl.name || startSpot?.name === stripEmojiPrefix(lbl.name)) return;
        const anchor = projectPt(lbl.coords[0], lbl.coords[1]);
        const ax = anchor.x;
        const ay = anchor.y;
        if (ax < 20 || ax > rightSafeEdge || ay < 95 || ay > h - 195) return;

        const estW = Math.min(205, Math.max(120, lbl.name.length * 6.5 + 58));
        const estH = 26;
        const candidates = [
          { x: ax, y: ay },
          { x: ax, y: ay - 34 },
          { x: ax, y: ay + 34 },
          { x: ax + estW / 2 + 24, y: ay },
          { x: ax - estW / 2 - 24, y: ay },
          { x: ax + 55, y: ay - 36 },
          { x: ax - 55, y: ay - 36 },
          { x: ax + 55, y: ay + 36 },
          { x: ax - 55, y: ay + 36 }
        ];

        const cleanSpot = candidates.find((c) => {
          const box = { x1: c.x - estW / 2, y1: c.y - estH / 2, x2: c.x + estW / 2, y2: c.y + estH / 2 };
          if (box.x1 < 12 || box.x2 > rightSafeEdge || box.y1 < 98 || box.y2 > h - 195) return false;
          return !occupied.some((o) => boxesOverlap(box, o, 6));
        });

        if (cleanSpot) {
          reserve(cleanSpot.x, cleanSpot.y, estW, estH);
          placedRooms.push({
            ...lbl,
            ax,
            ay,
            x: cleanSpot.x,
            y: cleanSpot.y,
            dodged: Math.hypot(cleanSpot.x - ax, cleanSpot.y - ay) > 14
          });
        }
      });
    }

    const magnets = [];
    const magnetBoxes = [];
    const isNarrow = w < 600;
    const cx = w / 2;
    const cy = h / 2;
    const minX = isNarrow ? 64 : 84;
    const maxX = Math.max(minX + 60, rightSafeEdge - (isNarrow ? 52 : 74));
    const hasTallTopHud = Boolean(targetDest || activeElevator || multiFloorPlan);
    const minY = hasTallTopHud ? (isNarrow ? 216 : 212) : (isNarrow ? 86 : 118);
    const bottomReserve = isHubCollapsed ? (isNarrow ? 136 : 134) : (isNarrow ? 268 : 242);
    const maxY = Math.max(minY + 60, h - bottomReserve);

    const candidateTargets = [];
    if (targetDest) {
      candidateTargets.push({
        id: 'magnet-dest',
        label: stripEmojiPrefix(targetDest.name),
        iconKey: targetDest.iconKey || resolveIconKey(targetDest),
        coords: targetDest.coords,
        isDest: true
      });
    }
    if (showLabels) {
      exitBadges.forEach((ex) => {
        candidateTargets.push({
          id: `magnet-${ex.id}`,
          label: lang === 'ja' && ex.textJa ? ex.textJa : stripEmojiPrefix(ex.text),
          iconKey: 'exit',
          coords: ex.coords,
          isDest: false
        });
      });
    }

    const refCoords = startSpot?.coords || [STATIONS[station].coords[1], STATIONS[station].coords[0]];
    const offScreen = candidateTargets
      .map((item) => {
        const p = projectPt(item.coords[0], item.coords[1]);
        const isOff = p.x < 18 || p.x > w - 18 || p.y < minY - 24 || p.y > maxY + 24;
        const distM = metersBetween(refCoords, item.coords);
        return { ...item, p, isOff, distM };
      })
      .filter((item) => item.isOff)
      .sort((a, b) => (b.isDest ? 1 : 0) - (a.isDest ? 1 : 0) || a.distM - b.distM)
      .slice(0, 4);

    offScreen.forEach((item) => {
      const dx = item.p.x - cx;
      const dy = item.p.y - cy;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      const tX = dx > 0 ? (maxX - cx) / dx : dx < 0 ? (minX - cx) / dx : Infinity;
      const tY = dy > 0 ? (maxY - cy) / dy : dy < 0 ? (minY - cy) / dy : Infinity;
      const t = Math.min(tX, tY);

      let mx = cx + dx * t;
      let my = cy + dy * t;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const shortLabel = item.label.length > 20 ? `${item.label.slice(0, 19)}…` : item.label;
      const wBox = Math.min(182, Math.max(115, shortLabel.length * 6.2 + 64));
      const hBox = 30;

      for (let tries = 0; tries < 5; tries++) {
        const cand = { x1: mx - wBox / 2, y1: my - hBox / 2, x2: mx + wBox / 2, y2: my + hBox / 2 };
        if (!magnetBoxes.some((prev) => boxesOverlap(cand, prev, 6))) break;
        if (Math.abs(mx - minX) < 12 || Math.abs(mx - maxX) < 12) {
          my = Math.max(minY, Math.min(maxY, my + 36));
        } else {
          mx = Math.max(minX, Math.min(maxX, mx + wBox + 10));
        }
      }

      magnetBoxes.push({ x1: mx - wBox / 2, y1: my - hBox / 2, x2: mx + wBox / 2, y2: my + hBox / 2 });

      magnets.push({
        id: item.id,
        label: shortLabel,
        iconKey: item.iconKey,
        coords: item.coords,
        distM: item.distM,
        isDest: item.isDest,
        x: mx,
        y: my,
        angleDeg
      });
    });

    return {
      placedSideSigns: dynamicSides,
      placedRoomLabels: placedRooms,
      placedLandmarks: placedLms,
      edgeMagnets: magnets
    };
  }, [
    cameraTick,
    floorLandmarksGeo,
    routeBreadcrumbs,
    pointFacilities,
    startSpot,
    targetDest,
    activeElevator,
    multiFloorPlan,
    isHubCollapsed,
    exitBadges,
    sideSigns,
    roomLabels,
    icGateCrossCoord,
    showLabels,
    peekingLandmarkId,
    isZenMode,
    selectedFloor,
    activeFloorUsesOsm,
    station
  ]);

  const currentBearing = mapRef.current ? mapRef.current.getBearing() : -12;
  const firstStatus =
    stationDetail?.service_status?.find((s) => {
      const msg = s.text || s.status || '';
      return msg && !msg.includes('平常') && !/normal/i.test(msg);
    }) || stationDetail?.service_status?.[0];
  const enAlertFallback = stripEmojiPrefix(
    translateOdptStatus(firstStatus?.text || firstStatus?.status, firstStatus?.railway)
  );
  const lineAlertText = formatLocalizedLineAlert(firstStatus, enAlertFallback, lang);
  const liveDelayMinutes = stationDetail?.congestion?.live_delay_minutes || 0;
  const hasLiveDelay = liveDelayMinutes >= 1;
  const busyLevelRaw = stationDetail?.congestion?.busy_level || 'normal';
  const busyShortLabel = (UI_STRINGS[lang]?.busyShort || UI_STRINGS.en.busyShort)[busyLevelRaw] || busyLevelRaw.toUpperCase();

  const activeLoadoutObj = LOADOUT_MODES.find((m) => m.id === loadoutMode);
  const activeLoadoutHint = activeLoadoutObj ? getLocalizedLoadoutHint(activeLoadoutObj, lang) : null;
  const activeElevStreetAccess = activeElevator ? getElevatorStreetAccess(activeElevator.levels) : null;
  const activeElevAccessLabel = activeElevStreetAccess
    ? activeElevStreetAccess.isDirect
      ? t(lang, 'directToStreet')
      : (() => {
          const nums = (activeElevator?.levels || []).map((l) => parseFloat(l)).filter((n) => !Number.isNaN(n));
          const highest = nums.length > 0 ? Math.max(...nums) : -1;
          return t(lang, 'transferRequired', formatFloor(String(highest)));
        })()
    : '';
  const isOffGroundFloor = selectedFloor !== '0' && selectedFloor !== 'ALL';
  const planGoingUp = multiFloorPlan
    ? parseFloat(multiFloorPlan.destFloor) > parseFloat(multiFloorPlan.originFloor)
    : true;

  return (
    <div className={`map-wrapper ${isZenMode ? 'zen-mode-active' : ''}`}>
      {/* LIVE rotating compass + Heads-up Auto-rotate toggle */}
      <div
        className="compass-widget"
        title={lang === 'ja' ? 'タップして北を上に戻す' : 'Tap to align North Up'}
        onClick={() => {
          setIsHeadsUp(false);
          mapRef.current?.easeTo({ bearing: 0, duration: 500 });
        }}
      >
        <div className="compass-dial" style={{ transform: `rotate(${-currentBearing}deg)` }}>
          <span className="compass-cardinal" style={{ top: '4px', left: '50%', transform: 'translateX(-50%)', color: '#ef4444' }}>N</span>
          <span className="compass-cardinal" style={{ bottom: '4px', left: '50%', transform: 'translateX(-50%)', color: '#94a3b8' }}>S</span>
          <span className="compass-cardinal" style={{ right: '5px', top: '50%', transform: 'translateY(-50%)', color: '#fb923c' }}>E</span>
          <span className="compass-cardinal" style={{ left: '5px', top: '50%', transform: 'translateY(-50%)', color: '#60a5fa' }}>W</span>
          <svg width="24" height="24" viewBox="0 0 24 24" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            <polygon points="12,2 15,12 9,12" fill="#ef4444" />
            <polygon points="12,22 15,12 9,12" fill="#cbd5e1" />
          </svg>
        </div>
      </div>

      <button
        className={`heads-up-pill ${isHeadsUp ? 'active' : ''}`}
        title={lang === 'ja' ? '進行方向が常に上になるよう自動回転' : 'Auto-rotate map so your walking route always points straight up'}
        onClick={() => {
          const nextState = !isHeadsUp;
          setIsHeadsUp(nextState);
          if (nextState && !targetDest && pointFacilities.length > 0) {
            const candidate =
              pointFacilities.find((f) => f.properties.isElevator) ||
              pointFacilities.find((f) => f.properties.isFacility);
            if (candidate) {
              setTargetDest({
                name: candidate.properties.name,
                icon: candidate.properties.icon || '🛗',
                iconKey: resolveIconKey(candidate.properties),
                coords: candidate.geometry.coordinates,
                isPaid: candidate.properties.isPaidZone,
                isElevator: !!candidate.properties.isElevator,
                levels: candidate.properties.levels
              });
            }
          }
        }}
      >
        <FacilityIcon iconKey="compass" size={13} strokeWidth={2.1} />
        <span>{isHeadsUp ? t(lang, 'headsUpOn') : t(lang, 'headsUp')}</span>
      </button>

      {/* Compact vertical floor selector along the right edge of the screen */}
      <div className="depth-ladder" aria-label={lang === 'ja' ? '階層セレクター' : 'Station floor depth ladder'}>
        <button
          className={`depth-rung all-rung ${selectedFloor === 'ALL' ? 'active' : ''}`}
          style={{ '--rung-color': '#38bdf8' }}
          title={lang === 'ja' ? '全階層を3Dで表示' : 'View all floors stacked in 3D'}
          onClick={() => setSelectedFloor('ALL')}
        >
          <span>{lang === 'ja' ? '全階' : 'ALL'}</span>
          <span className="depth-rung-meters">3D</span>
        </button>
        {floorsToDisplay.map((lvl) => {
          const isCurrent = selectedFloor === lvl;
          const liftServes =
            activeElevator?.levels?.includes(lvl) ||
            (multiFloorPlan && (lvl === multiFloorPlan.originFloor || lvl === multiFloorPlan.destFloor));
          const flowStatus = getBreathabilityStatus(lvl);
          return (
            <button
              key={`ladder-${lvl}`}
              className={`depth-rung ${isCurrent ? 'active' : ''} ${liftServes ? 'lift-reachable' : ''}`}
              style={{ '--rung-color': getFloorColor(lvl) }}
              title={formatFloor(lvl)}
              onClick={() => setSelectedFloor(lvl)}
            >
              <span className="depth-rung-top">
                <span>{formatFloor(lvl)}</span>
                <span className={`status-dot ${flowStatus}`} aria-hidden="true" />
              </span>
              <span className="depth-rung-meters">{getFloorDepthLabel(lvl)}</span>
            </button>
          );
        })}
      </div>

      {/* Top status bar showing your current location, language toggle, compass direction, and route info */}
      <div className="top-hud-stack">
        {startSpot && !ridingMessage && (
          <div
            className="you-are-here-card"
            onClick={triggerPuckPeek}
            style={{
              borderColor: getFloorColor(selectedFloor === 'ALL' ? '0' : selectedFloor)
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
              <span style={{
                width: '11px', height: '11px', borderRadius: '50%',
                background: '#3b82f6', border: '2px solid #ffffff', flexShrink: 0,
                boxShadow: '0 0 8px #38bdf8'
              }} />
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                <span className="you-are-here-meta">
                  <span>
                    {t(lang, 'youAreHere')} • {activeStationDisplayName.toUpperCase()} {getLocalizedFloorName(selectedFloor, lang)} ({getFloorDepthLabel(selectedFloor === 'ALL' ? '0' : selectedFloor)})
                  </span>
                  <span className="hud-layer-chip">
                    <FacilityIcon iconKey="layers" size={10} strokeWidth={2.2} />
                    {activeFloorUsesOsm ? t(lang, 'osmLayer') : t(lang, 'blueprintLayer')}
                  </span>
                </span>
                <span className="you-are-here-title">
                  {getLocalizedStartSpotName(stripEmojiPrefix(startSpot.name), lang)}
                </span>
              </div>
            </div>

            <div className="you-are-here-right">
              <span className={`top-hud-zone-pill ${startSpot.isPaid ? 'paid' : 'free'}`}>
                {startSpot.isPaid ? t(lang, 'paidZone') : t(lang, 'freeZone')}
              </span>
              <button
                type="button"
                className="lang-toggle-pill"
                aria-label={lang === 'en' ? 'Switch language to Japanese' : '言語を英語に切り替える'}
                onClick={(e) => {
                  e.stopPropagation();
                  setLang((prev) => (prev === 'en' ? 'ja' : 'en'));
                }}
              >
                <span className={lang === 'en' ? 'active' : ''}>EN</span>
                <span className={lang === 'ja' ? 'active' : ''}>日本語</span>
              </button>
            </div>
          </div>
        )}

        {arrivalDestName && !ridingMessage && (
          <div className="arrival-toast-pill" onClick={() => setArrivalDestName(null)}>
            <FacilityIcon iconKey="check" size={14} strokeWidth={2.6} />
            <span>{t(lang, 'arrivedToast', arrivalDestName)}</span>
          </div>
        )}

        {shareToast && !ridingMessage && (
          <div className="arrival-toast-pill share-toast" onClick={() => setShareToast(false)}>
            <FacilityIcon iconKey="check" size={14} strokeWidth={2.6} />
            <span>{t(lang, 'linkCopied')}</span>
          </div>
        )}

        {(isZenMode || activeLoadoutHint) && !ridingMessage && (
          <div
            className="zen-mode-pill"
            onClick={() => {
              if (isZenMode) setIsZenMode(false);
              else setLoadoutMode('all');
            }}
          >
            {isZenMode ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FacilityIcon iconKey="zen" size={14} />
                {t(lang, 'zenBanner')}
              </span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FacilityIcon iconKey={HUD_ICON_MAP[activeLoadoutObj.id] || 'standard'} size={14} />
                {stripEmojiPrefix(getLocalizedLoadoutLabel(activeLoadoutObj, lang))} • {activeLoadoutHint}
              </span>
            )}
          </div>
        )}

        {/* MULTI-FLOOR STEP-FREE ROUTE STEPPER CARD */}
        {multiFloorPlan && routeGuidance && !ridingMessage && (
          <div className="multifloor-card">
            <div className="multifloor-header">
              <span className="multifloor-title">
                <FacilityIcon iconKey="layers" size={13} strokeWidth={2.3} style={{ color: '#67e8f9' }} />
                <span>{t(lang, 'stepFree')}</span>
                <span className="multifloor-floor-badge" style={{ background: getFloorColor(multiFloorPlan.originFloor) }}>
                  {formatFloor(multiFloorPlan.originFloor)}
                </span>
                <FacilityIcon iconKey="arrowRight" size={12} strokeWidth={2.5} style={{ color: '#94a3b8' }} />
                <span className="multifloor-floor-badge" style={{ background: getFloorColor(multiFloorPlan.destFloor) }}>
                  {formatFloor(multiFloorPlan.destFloor)}
                </span>
              </span>
              <div className="route-action-group">
                <button
                  className={`route-action-btn ${showRouteSteps ? 'active' : ''}`}
                  onClick={() => setShowRouteSteps((prev) => !prev)}
                >
                  <FacilityIcon iconKey="list" size={11} strokeWidth={2.4} />
                  <span>{t(lang, 'steps')}</span>
                </button>
                {multiFloorPlan.currentLeg === 2 && (
                  <button
                    className="route-action-btn arrived"
                    onClick={handleMarkArrived}
                  >
                    <FacilityIcon iconKey="check" size={11} strokeWidth={2.6} />
                    <span>{t(lang, 'arrived')}</span>
                  </button>
                )}
                <button
                  className="route-action-btn"
                  onClick={() => {
                    setMultiFloorPlan(null);
                    setTargetDest(null);
                    setActiveElevator(null);
                    setEscapeActive(false);
                  }}
                >
                  <FacilityIcon iconKey="close" size={11} strokeWidth={2.4} />
                  <span>{t(lang, 'clear')}</span>
                </button>
              </div>
            </div>

            <div className="route-eta-strip">
              <span className="eta-primary-pill">
                <FacilityIcon iconKey={HUD_ICON_MAP[loadoutMode] || 'standard'} size={12} strokeWidth={2.2} />
                <strong>{routeGuidance.metrics.etaLabel}</strong>
                <span>• {routeGuidance.metrics.walkMeters}m</span>
              </span>
              <span className="eta-meta-pill">{routeGuidance.metrics.paceLabel}</span>
              {routeGuidance.metrics.liftSec > 0 && (
                <span className="eta-meta-pill">{t(lang, 'liftWait')}</span>
              )}
              {routeGuidance.metrics.crowdSlowdown && (
                <span className="eta-meta-pill crowd">{t(lang, 'busyPace')}</span>
              )}
            </div>

            <div className="multifloor-steps">
              <button
                className={`mf-step ${multiFloorPlan.currentLeg === 1 ? 'active' : 'done'}`}
                onClick={() => handleSelectPlanLeg(1)}
              >
                <span className="mf-step-badge">
                  {multiFloorPlan.currentLeg > 1 ? <FacilityIcon iconKey="check" size={11} strokeWidth={2.6} /> : '1'}
                </span>
                <div className="mf-step-text">
                  <strong>{t(lang, 'walkLabel', formatFloor(multiFloorPlan.originFloor))}</strong>
                  <span>{multiFloorPlan.transferElevator.name} (~{routeGuidance.leg1M}m)</span>
                </div>
              </button>

              <button
                className={`mf-board-btn ${multiFloorPlan.currentLeg === 1 ? 'ready' : 'done'}`}
                onClick={() => handleBoardTransferLift(multiFloorPlan)}
              >
                <FacilityIcon iconKey="elevator" size={14} strokeWidth={2.3} />
                <span>
                  {multiFloorPlan.currentLeg === 1
                    ? t(lang, 'boardTo', formatFloor(multiFloorPlan.destFloor))
                    : t(lang, 'floorArrived', formatFloor(multiFloorPlan.destFloor))}
                </span>
                {multiFloorPlan.currentLeg === 1 && (
                  <FacilityIcon iconKey={planGoingUp ? 'chevronUp' : 'chevronDown'} size={13} strokeWidth={2.6} />
                )}
              </button>

              <button
                className={`mf-step ${multiFloorPlan.currentLeg === 2 ? 'active' : 'upcoming'}`}
                onClick={() => handleSelectPlanLeg(2)}
              >
                <span className="mf-step-badge">2</span>
                <div className="mf-step-text">
                  <strong>{t(lang, 'arriveLabel', formatFloor(multiFloorPlan.destFloor))}</strong>
                  <span>{multiFloorPlan.destination.name} (~{routeGuidance.leg2M}m)</span>
                </div>
              </button>
            </div>

            <div className="multifloor-subrow">
              {headingSummary && (
                <span style={{ color: '#fef08a', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <FacilityIcon iconKey="compass" size={12} strokeWidth={2.2} />
                  <span>{headingSummary}</span>
                </span>
              )}
              {routeGuidance.crossesGateNow && (
                <span className="zone-pill-mini paid">{t(lang, 'wideIcGate')}</span>
              )}
              {multiFloorPlan.transferElevator.isDirect && (
                <span className="zone-pill-mini free">{t(lang, 'directLift')}</span>
              )}
            </div>

            {showRouteSteps && (
              <div className="route-steps-drawer">
                {routeGuidance.steps.map((step, idx) => (
                  <div key={step.id} className={`route-step-item ${step.status}`}>
                    <span className="route-step-num">
                      {step.status === 'done' ? (
                        <FacilityIcon iconKey="check" size={10} strokeWidth={2.8} />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <FacilityIcon iconKey={step.iconKey} size={12} strokeWidth={2.2} />
                    <span>{step.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SINGLE-FLOOR ROUTE CARD */}
        {startSpot && targetDest && !multiFloorPlan && routeGuidance && !ridingMessage && (
          <div className="singlefloor-route-card">
            <div className="singlefloor-route-top">
              <span className="singlefloor-route-dest">
                <FacilityIcon iconKey="arrowRight" size={13} strokeWidth={2.5} />
                <FacilityIcon facility={targetDest} iconKey={targetDest.iconKey} size={15} />
                <span className="singlefloor-dest-name">{stripEmojiPrefix(targetDest.name)}</span>
              </span>
              <div className="route-action-group">
                <button
                  className={`route-action-btn ${showRouteSteps ? 'active' : ''}`}
                  onClick={() => setShowRouteSteps((prev) => !prev)}
                >
                  <FacilityIcon iconKey="list" size={11} strokeWidth={2.4} />
                  <span>{t(lang, 'steps')}</span>
                </button>
                <button
                  className="route-action-btn arrived"
                  onClick={handleMarkArrived}
                >
                  <FacilityIcon iconKey="check" size={11} strokeWidth={2.6} />
                  <span>{t(lang, 'arrived')}</span>
                </button>
                <button
                  className="route-action-btn"
                  onClick={() => { setTargetDest(null); setActiveElevator(null); setEscapeActive(false); }}
                >
                  <FacilityIcon iconKey="close" size={11} strokeWidth={2.4} />
                  <span>{t(lang, 'clear')}</span>
                </button>
              </div>
            </div>

            <div className="route-eta-strip">
              <span className="eta-primary-pill on-gradient">
                <FacilityIcon iconKey={HUD_ICON_MAP[loadoutMode] || 'standard'} size={12} strokeWidth={2.2} />
                <strong>{routeGuidance.metrics.etaLabel}</strong>
                <span>• {routeGuidance.metrics.walkMeters}m</span>
              </span>
              <span className="eta-meta-pill on-gradient">{routeGuidance.metrics.paceLabel}</span>
              {routeGuidance.crossesGateNow && (
                <span className="zone-pill-mini paid">{t(lang, 'wideIcGate')}</span>
              )}
              {routeGuidance.metrics.crowdSlowdown && (
                <span className="eta-meta-pill crowd">{t(lang, 'busyPace')}</span>
              )}
            </div>

            {headingSummary && (
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#fef08a', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <FacilityIcon iconKey="compass" size={12} strokeWidth={2.1} />
                <span>{headingSummary}</span>
              </div>
            )}

            {!showRouteSteps && routeBreadcrumbs.length > 0 && (
              <div style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.96, display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' }}>
                <span style={{ color: '#e0f2fe' }}>{t(lang, 'signsPrefix')}</span>
                {routeBreadcrumbs.map((lm, i) => (
                  <span key={lm.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <FacilityIcon iconKey={resolveLandmarkIconKey(lm)} size={12} strokeWidth={2.1} />
                    <strong style={{ color: '#fef08a' }}>{lm.ja}</strong> ({lm.label})
                    {i < routeBreadcrumbs.length - 1 && (
                      <FacilityIcon iconKey="arrowRight" size={11} strokeWidth={2.4} style={{ opacity: 0.85 }} />
                    )}
                  </span>
                ))}
              </div>
            )}

            {showRouteSteps && (
              <div className="route-steps-drawer on-gradient">
                {routeGuidance.steps.map((step, idx) => (
                  <div key={step.id} className={`route-step-item ${step.status}`}>
                    <span className="route-step-num">{idx + 1}</span>
                    <FacilityIcon iconKey={step.iconKey} size={12} strokeWidth={2.2} />
                    <span>{step.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeElevator && !multiFloorPlan && !ridingMessage && (
          <div style={{
            background: 'rgba(15, 23, 42, 0.96)', border: '2px solid #38bdf8', color: '#ffffff',
            padding: '8px 14px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '6px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.75)', width: '100%', boxSizing: 'border-box'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FacilityIcon iconKey="elevator" size={15} strokeWidth={2.2} />
                <span>{activeElevator.name}</span>
                <span className={`zone-pill-mini ${activeElevator.isPaid ? 'paid' : 'free'}`}>
                  {activeElevator.isPaid ? t(lang, 'paidZone') : t(lang, 'freeShort')}
                </span>
              </span>
              {activeElevStreetAccess && (
                <span className={`street-access-badge ${activeElevStreetAccess.isDirect ? 'direct' : 'transfer'}`}>
                  {activeElevAccessLabel}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 700 }}>{t(lang, 'rideTo')}</span>
              {activeElevator.levels.filter((l) => l !== selectedFloor).map((lvl) => {
                const isGoingUp = parseFloat(lvl) > parseFloat(selectedFloor === 'ALL' ? '0' : selectedFloor);
                return (
                  <button
                    key={lvl}
                    onClick={() => handleRideElevator(lvl, activeElevator)}
                    style={{
                      background: getFloorColor(lvl), color: '#0f172a', border: 'none',
                      padding: '4px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', gap: '4px'
                    }}
                  >
                    <FacilityIcon iconKey={isGoingUp ? 'chevronUp' : 'chevronDown'} size={13} strokeWidth={2.6} />
                    <span>{formatFloor(lvl)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {ridingMessage && (
          <div style={{
            background: '#facc15', color: '#0f172a', padding: '10px 22px', borderRadius: '999px',
            fontWeight: 900, fontSize: '0.95rem', boxShadow: '0 0 25px rgba(250, 204, 21, 0.8)',
            display: 'inline-flex', alignItems: 'center', gap: '8px'
          }}>
            <FacilityIcon iconKey="elevator" size={18} strokeWidth={2.3} />
            <span>{ridingMessage}</span>
          </div>
        )}
      </div>

      {/* LAYER 1: Dark-mode background map and 3D building rendering engine */}
      <div
        ref={mapContainerRef}
        className={isRidingCab ? 'elevator-cab-riding' : ''}
        style={{ position: 'relative', zIndex: 2, height: '100%', width: '100%' }}
      />

      {/* LAYER 2: On-screen navigation graphics */}
      <svg
        data-tick={cameraTick}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 3, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="trail-2026-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#00f2fe" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>

          <filter id="glow-2026" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {mapRef.current && activeRoutePoints && (() => {
          const screenPts = activeRoutePoints.map(([lon, lat]) => projectPt(lon, lat));
          const polyString = screenPts.map((p) => `${p.x},${p.y}`).join(' ');
          const startScreen = screenPts[0];
          const destPt = screenPts[screenPts.length - 1];
          const nextPt = screenPts.find((p) => Math.hypot(p.x - startScreen.x, p.y - startScreen.y) > 8) || destPt;
          const beamAngle = Math.atan2(nextPt.y - startScreen.y, nextPt.x - startScreen.x);
          const coneLen = 68;
          const spread = 0.46;
          const c1x = startScreen.x + Math.cos(beamAngle - spread) * coneLen;
          const c1y = startScreen.y + Math.sin(beamAngle - spread) * coneLen;
          const c2x = startScreen.x + Math.cos(beamAngle + spread) * coneLen;
          const c2y = startScreen.y + Math.sin(beamAngle + spread) * coneLen;

          return (
            <g>
              <path
                d={`M ${startScreen.x} ${startScreen.y} L ${c1x} ${c1y} A ${coneLen} ${coneLen} 0 0 1 ${c2x} ${c2y} Z`}
                fill="rgba(56, 189, 248, 0.34)"
                filter="url(#glow-2026)"
              />
              <polyline
                points={polyString}
                fill="none"
                stroke="url(#trail-2026-grad)"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.35"
                filter="url(#glow-2026)"
              />
              <polyline
                points={polyString}
                fill="none"
                stroke="url(#trail-2026-grad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={polyString}
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="trail-flow-2026"
              />
              <circle cx={destPt.x} cy={destPt.y} r="16" fill="rgba(16, 185, 129, 0.25)" stroke="#00f2fe" strokeWidth="3" />
              <circle cx={destPt.x} cy={destPt.y} r="5" fill="#ffffff" />
            </g>
          );
        })()}

        {placedRoomLabels.filter((r) => r.dodged).map((r) => (
          <g key={`room-leader-${r.id}`}>
            <line x1={r.ax} y1={r.ay} x2={r.x} y2={r.y} stroke={r.color} strokeWidth="1.5" strokeDasharray="3,3" opacity="0.85" />
            <circle cx={r.ax} cy={r.ay} r="3" fill={r.color} />
          </g>
        ))}

        {placedLandmarks.filter((lm) => lm.dodged).map((lm) => (
          <g key={`leader-${lm.id}`}>
            <line
              x1={lm.ax}
              y1={lm.ay}
              x2={lm.x}
              y2={lm.y}
              stroke={lm.isOnRoute ? '#38bdf8' : 'rgba(148, 163, 184, 0.65)'}
              strokeWidth="1.5"
              strokeDasharray="3,3"
            />
            <circle cx={lm.ax} cy={lm.ay} r="3.5" fill={lm.isOnRoute ? '#38bdf8' : '#cbd5e1'} />
          </g>
        ))}
      </svg>

      {/* LAYER 3: Floating signs, room names, bilingual station landmarks, and edge magnets */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none', overflow: 'hidden' }}>
        {placedSideSigns.map((side) => (
          <div
            key={side.id}
            style={{
              position: 'absolute',
              left: `${side.x}px`,
              top: `${side.y}px`,
              transform: 'translate(-50%, -50%)',
              zIndex: 6
            }}
          >
            <div
              className="dynamic-side-sign"
              style={{ background: side.bg, border: `2px solid ${side.border}` }}
            >
              {side.isLeft && <FacilityIcon iconKey="arrowLeft" size={13} strokeWidth={2.4} />}
              <span>{lang === 'ja' ? `${side.ja} • ${side.label}` : `${side.label} • ${side.ja}`}</span>
              {!side.isLeft && <FacilityIcon iconKey="arrowRight" size={13} strokeWidth={2.4} />}
            </div>
          </div>
        ))}

        {placedRoomLabels.map((lbl) => {
       const cleanRoomName = stripEmojiPrefix(lbl.name);
       const displayRoomName = lang === 'ja' && lbl.nameJa ? lbl.nameJa : cleanRoomName;
       const secondaryRoomJa = lang === 'en' && lbl.nameJa ? lbl.nameJa.split(' ')[0] : '';
       const accent = getTransitAccentColor(lbl.name);
       return (
         <div
           key={lbl.id}
           style={{
             position: 'absolute',
             left: `${lbl.x}px`,
             top: `${lbl.y}px`,
             transform: 'translate(-50%, -50%)',
             zIndex: 8
           }}
         >
           <div
             className="room-dodged-pill"
             style={{
               border: `1.5px solid ${accent || lbl.color}`,
               opacity: activeRoutePoints ? 0.58 : 1
             }}
             onClick={(e) => {
               e.stopPropagation();
               setStartSpot({ name: displayRoomName, coords: lbl.coords, isPaid: lbl.isPaid });
               triggerPuckPeek();
             }}
           >
             <FacilityIcon
               iconKey={resolveRoomIconKey(lbl.name)}
               size={14}
               strokeWidth={2.1}
               style={{ color: accent || '#cbd5e1' }}
             />
             <span>{displayRoomName}</span>
             {secondaryRoomJa && <span className="room-ja-sub">{secondaryRoomJa}</span>}
             <span className={`zone-pill-mini ${lbl.isPaid ? 'paid' : 'free'}`}>
               {lbl.isPaid ? t(lang, 'paidZone') : t(lang, 'freeShort')}
             </span>
           </div>
         </div>
       );
     })}

        {placedLandmarks.map((lm) => {
          const sinceTag = /^\d{4}$/.test(lm.since)
            ? lang === 'ja'
              ? `${lm.since}年`
              : `Est. ${lm.since}`
            : lm.since;
          const lmIconKey = resolveLandmarkIconKey(lm);
          return (
            <div
              key={lm.id}
              style={{
                position: 'absolute',
                left: `${lm.x}px`,
                top: `${lm.y}px`,
                transform: 'translate(-50%, -50%)',
                zIndex: lm.isPeeking ? 25 : lm.isOnRoute ? 12 : 5
              }}
            >
              {lm.mode === 'pill' ? (
                <div
                  className="landmark-dodged-pill"
                  title={`${lm.ja} • ${lm.label} (${sinceTag})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerLandmarkPeek(lm.id);
                  }}
                >
                  <span className="landmark-pill-icon">
                    <FacilityIcon iconKey={lmIconKey} size={15} strokeWidth={2.1} />
                  </span>
                  <div className="landmark-sign-stack">
                    <span className="landmark-ja-sign">{lm.ja}</span>
                    <span className="landmark-en-sign">
                      {lm.label} <span style={{ color: '#94a3b8' }}>• {sinceTag}</span>
                    </span>
                  </div>
                  <button
                    className="im-here-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSetLandmarkAsHere(lm);
                    }}
                  >
                    {t(lang, 'imHere')}
                  </button>
                </div>
              ) : (
                <div
                  className={`landmark-icon-chip ${lm.isOnRoute ? 'on-route' : ''}`}
                  title={`${lm.ja} • ${lm.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerLandmarkPeek(lm.id);
                  }}
                >
                  <FacilityIcon iconKey={lmIconKey} size={15} strokeWidth={2.1} />
                </div>
              )}
            </div>
          );
        })}

        {edgeMagnets.map((mag) => (
          <div
            key={mag.id}
            style={{
              position: 'absolute',
              left: `${mag.x}px`,
              top: `${mag.y}px`,
              transform: 'translate(-50%, -50%)',
              zIndex: mag.isDest ? 30 : 18
            }}
          >
            <button
              className={`edge-magnet-pill ${mag.isDest ? 'is-dest' : ''}`}
              title={`${mag.label} (~${mag.distM}m)`}
              onClick={(e) => {
                e.stopPropagation();
                mapRef.current?.easeTo({
                  center: mag.coords,
                  zoom: Math.max(mapRef.current.getZoom(), 17.15),
                  duration: 550
                });
              }}
            >
              <span
                className="edge-magnet-arrow"
                style={{ transform: `rotate(${mag.angleDeg}deg)` }}
              >
                <FacilityIcon iconKey="navArrow" size={12} />
              </span>
              <FacilityIcon iconKey={mag.iconKey || 'exit'} size={12} strokeWidth={2.2} />
              <span>{mag.label}</span>
              <span className="edge-magnet-dist">{mag.distM}m</span>
            </button>
          </div>
        ))}
      </div>

      {showIntelDrawer && (
        <div className="intel-drawer-backdrop" onClick={() => setShowIntelDrawer(false)}>
          <div className="intel-drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="intel-drawer-handle" aria-hidden="true" />
            <div className="intel-drawer-header">
              <strong className="intel-drawer-title">
                <FacilityIcon iconKey="intel" size={18} strokeWidth={2.2} />
                <span>{t(lang, 'intelTitle')}</span>
              </strong>
              <button
                className="intel-drawer-close"
                onClick={() => setShowIntelDrawer(false)}
              >
                <FacilityIcon iconKey="close" size={13} strokeWidth={2.4} />
                <span>{t(lang, 'close')}</span>
              </button>
            </div>
            <StationDetail
              operator={selectedOperator}
              name={STATIONS[station].apiName}
              availableOperators={STATIONS[station].operators || ['JR-East']}
              onSelectOperator={setSelectedOperator}
              lang={lang}
              onSelectStationFeature={(feat) => {
                try {
                  const { stationKey, operator: opCode } = registerDynamicStation(feat);
                  handleSelectStation(stationKey, opCode);
                } catch (err) {
                  console.error('Failed to jump to ranked station:', feat, err);
                } finally {
                  setShowIntelDrawer(false);
                }
              }}
            />
          </div>
        </div>
      )}

      {/* 1-Tap Demo Scenarios & Shareable Link Modal */}
      {showDemoModal && (
        <div className="station-search-backdrop" onClick={() => setShowDemoModal(false)}>
          <div className="demo-scenarios-modal" onClick={(e) => e.stopPropagation()}>
            <div className="demo-modal-header">
              <div>
                <div className="demo-modal-title">
                  <FacilityIcon iconKey="star" size={16} strokeWidth={2.3} style={{ color: '#facc15' }} />
                  <span>{t(lang, 'demosTitle')}</span>
                </div>
                <div className="demo-modal-sub">{t(lang, 'demosSubtitle')}</div>
              </div>
              <button className="station-search-close" onClick={() => setShowDemoModal(false)}>
                {t(lang, 'close')}
              </button>
            </div>

            <div className="demo-cards-grid">
              {DEMO_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className="demo-scenario-card"
                  onClick={() => applyDemoScenario(sc)}
                >
                  <div className="demo-card-top">
                    <span className="demo-card-icon">
                      <FacilityIcon iconKey={sc.iconKey} size={16} strokeWidth={2.2} />
                    </span>
                    <span className="demo-card-badge">
                      {lang === 'ja' ? sc.badgeJa : sc.badgeEn}
                    </span>
                  </div>
                  <div className="demo-card-title">
                    {lang === 'ja' ? sc.titleJa : sc.titleEn}
                  </div>
                  <div className="demo-card-desc">
                    {lang === 'ja' ? sc.descJa : sc.descEn}
                  </div>
                  <div className="demo-card-cta">
                    <span>{t(lang, 'launchScenario')}</span>
                    <FacilityIcon iconKey="arrowRight" size={12} strokeWidth={2.5} />
                  </div>
                </button>
              ))}
            </div>

            <div className="demo-modal-footer">
              <button
                type="button"
                className="demo-share-btn"
                onClick={() => {
                  handleCopyShareLink();
                  setShowDemoModal(false);
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                <span>{t(lang, 'copyCurrentLink')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dark Bilingual 1,300+ Station Search Modal */}
      {showSearchModal && (
        <div className="station-search-backdrop" onClick={() => setShowSearchModal(false)}>
          <div className="station-search-modal" onClick={(e) => e.stopPropagation()}>
            <div className="station-search-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                <FacilityIcon iconKey="search" size={16} strokeWidth={2.2} style={{ color: '#38bdf8' }} />
                <input
                  type="text"
                  autoFocus
                  className="station-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(lang, 'searchPlaceholderModal', allOdptStations.length.toLocaleString())}
                />
                {searchQuery && (
                  <button className="station-search-clear" onClick={() => setSearchQuery('')} aria-label="Clear search">
                    <FacilityIcon iconKey="close" size={14} strokeWidth={2.4} />
                  </button>
                )}
              </div>
              <button className="station-search-close" onClick={() => setShowSearchModal(false)}>
                {t(lang, 'close')}
              </button>
            </div>

            <div className="station-search-ops">
              <button
                className={`search-op-pill ${searchOpFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setSearchOpFilter('ALL')}
              >
                {t(lang, 'allCount', allOdptStations.length)}
              </button>
              {odptOperators.map((op) => (
                <button
                  key={op.code}
                  className={`search-op-pill ${searchOpFilter === op.code ? 'active' : ''}`}
                  onClick={() => setSearchOpFilter(op.code)}
                >
                  {op.name}
                </button>
              ))}
            </div>

            {!searchQuery && searchOpFilter === 'ALL' && (
              <div className="station-search-flagships">
                <span className="flagship-label">
                  <FacilityIcon iconKey="star" size={12} strokeWidth={2.2} />
                  <span>{t(lang, 'flagshipHubs')}</span>
                </span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {FLAGSHIP_KEYS.map((key) => (
                    <button
                      key={key}
                      className={`station-pill ${station === key ? 'active' : ''}`}
                      onClick={() => handleSelectStation(key, STATIONS[key].operators[0])}
                    >
                      {lang === 'ja'
                        ? `${STATIONS[key].nameJa} (${STATIONS[key].name})`
                        : `${STATIONS[key].name} (${STATIONS[key].nameJa})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="station-search-list">
              {filteredStations.length === 0 ? (
                <div style={{ padding: '24px 12px', textAlign: 'center', color: '#94a3b8', fontSize: '0.84rem' }}>
                  {t(lang, 'noStationsMatch', searchQuery)}
                </div>
              ) : (
                filteredStations.map((feat) => {
                  const p = feat.properties;
                  const busy = p.busy_level || 'normal';
                  const isCurrent =
                    STATIONS[station]?.apiName?.toLowerCase() === (p.name || '').toLowerCase() &&
                    selectedOperator === p.operator;
                  const rowTitle = lang === 'ja' ? p.name_ja || p.name_en || p.name : p.name_en || p.name;
                  const rowSubTitle = lang === 'ja' ? p.name_en : p.name_ja;
                  const busyText = (UI_STRINGS[lang]?.busyShort || UI_STRINGS.en.busyShort)[busy] || busy.toUpperCase();

                  return (
                    <button
                      key={`${p.operator}-${p.name}`}
                      className={`station-search-row ${isCurrent ? 'active' : ''}`}
                      onClick={() => {
                        const { stationKey, operator: opCode } = registerDynamicStation(feat);
                        handleSelectStation(stationKey, opCode);
                      }}
                    >
                      <div style={{ textAlign: 'left', minWidth: 0 }}>
                        <div className="search-row-title">
                          {rowTitle}
                          {rowSubTitle && rowSubTitle !== rowTitle && (
                            <span className="search-row-ja">{rowSubTitle}</span>
                          )}
                        </div>
                        <div className="search-row-sub">
                          <span className="search-op-tag">{p.operator}</span>
                          {p.passengers_per_day && (
                            <span>{t(lang, 'perDayShort', (p.passengers_per_day / 1000).toFixed(0))}</span>
                          )}
                        </div>
                      </div>
                      <span className={`search-busy-pill ${busy}`}>
                        <span className={`status-dot ${busy}`} aria-hidden="true" />
                        <span>{busyText}</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      <div className={`smart-hub-card ${isHubCollapsed && !isFlipped ? 'collapsed' : ''}`}>
        {!isFlipped ? (
          <>
            <button
              className="hub-collapse-tab"
              onClick={() => setIsHubCollapsed((prev) => !prev)}
              aria-expanded={!isHubCollapsed}
            >
              <span className="hub-grab-bar" />
              <span className="hub-collapse-label">
                <FacilityIcon iconKey={isHubCollapsed ? 'chevronUp' : 'chevronDown'} size={13} strokeWidth={2.4} />
                <span>{isHubCollapsed ? t(lang, 'controlsExpand') : t(lang, 'controlsCollapse')}</span>
              </span>
            </button>

            {stationDetail && (
              <div
                className="congestion-banner"
                onClick={() => setExpandAlertText((prev) => !prev)}
                style={{
                  background: hasLiveDelay ? '#dc2626' : '#0f172a',
                  color: 'white',
                  padding: isHubCollapsed ? '6px 10px' : '7px 12px',
                  borderRadius: '12px',
                  fontSize: '0.76rem',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                    {hasLiveDelay ? (
                      <FacilityIcon iconKey="crowded" size={14} strokeWidth={2.2} style={{ color: '#fef08a' }} />
                    ) : (
                      <span className="status-dot quiet" aria-hidden="true" />
                    )}
                    <span
                      className={`odpt-alert-text ${expandAlertText ? 'expanded' : isHubCollapsed ? 'single-line' : 'two-line'}`}
                      title={lineAlertText}
                    >
                      {lineAlertText}
                    </span>
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    {!isHubCollapsed && (STATIONS[station].operators || []).length > 1 &&
                      STATIONS[station].operators.map((opCode) => (
                        <button
                          key={opCode}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOperator(opCode);
                          }}
                          style={{
                            background: selectedOperator === opCode ? '#38bdf8' : 'rgba(15,23,42,0.75)',
                            color: selectedOperator === opCode ? '#0f172a' : '#e2e8f0',
                            border: '1px solid rgba(255,255,255,0.35)',
                            borderRadius: '999px',
                            padding: '1px 7px',
                            fontSize: '0.66rem',
                            fontWeight: 900,
                            cursor: 'pointer'
                          }}
                        >
                          {opCode}
                        </button>
                      ))}
                    <span className={`data-source-badge ${stationDetail.isLive ? 'live' : 'demo'}`}>
                      <span className={`status-dot ${stationDetail.isLive ? 'quiet' : 'muted'}`} aria-hidden="true" />
                      <span>{stationDetail.isLive ? t(lang, 'liveOdpt') : t(lang, 'demo')}</span>
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '3px', opacity: 0.94 }}>
                  <span style={{ fontSize: '0.73rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    {hasLiveDelay ? (
                      <>
                        <FacilityIcon iconKey="crowded" size={12} strokeWidth={2.2} style={{ color: '#fef08a' }} />
                        <span>{t(lang, 'delayMin', stationDetail.congestion.live_delay_minutes)}</span>
                      </>
                    ) : (
                      <>
                        <span className="status-dot quiet" aria-hidden="true" />
                        <span>{t(lang, 'smoothFlow', busyShortLabel)}</span>
                      </>
                    )}
                  </span>
                  {hasLiveDelay ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEscapeActive(true);
                        setIsZenMode(true);
                        const [lat, lon] = STATIONS[station].coords;
                        startMultiFloorRoute({
                          name: lang === 'ja' ? '1F 南口休憩スペース' : '1F South Plaza & Oasis',
                          coords: [lon, lat - 0.00075],
                          isPaid: false,
                          floor: '0',
                          iconKey: 'oasis',
                          kind: 'Rest Oasis'
                        });
                      }}
                      style={{
                        background: 'rgba(15,23,42,0.85)',
                        color: '#6ee7b7',
                        border: '1px solid #34d399',
                        borderRadius: '999px',
                        padding: '2px 9px',
                        fontSize: '0.69rem',
                        fontWeight: 900,
                        cursor: 'pointer',
                        flexShrink: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <FacilityIcon iconKey="oasis" size={12} strokeWidth={2.2} />
                      <span>{t(lang, 'oasisEscape')}</span>
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.68rem', opacity: 0.78, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      {expandAlertText ? (
                        <>
                          <FacilityIcon iconKey="chevronUp" size={11} strokeWidth={2.4} />
                          <span>{t(lang, 'less')}</span>
                        </>
                      ) : (
                        t(lang, 'tapForDetails')
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="peek-action-row">
              <button
                className="station-search-trigger"
                onClick={() => setShowSearchModal(true)}
              >
                <FacilityIcon iconKey="search" size={14} strokeWidth={2.2} style={{ color: '#38bdf8' }} />
                <span className="search-trigger-text">
                  {t(lang, 'searchPlaceholderShort', activeStationDisplayName, selectedOperator, allOdptStations.length.toLocaleString())}
                </span>
                <FacilityIcon iconKey="chevronDown" size={13} strokeWidth={2.4} style={{ color: '#94a3b8' }} />
              </button>
              {isOffGroundFloor && !multiFloorPlan && (
                <button
                  onClick={handleQuickStreetExit}
                  className="station-pill hud-btn-inline street-exit-quick-btn"
                >
                  <FacilityIcon iconKey="exit" size={13} strokeWidth={2.3} />
                  <span>{t(lang, 'exit1fBtn')}</span>
                </button>
              )}
              <button
                onClick={() => setShowDemoModal(true)}
                className="station-pill hud-btn-inline demo-trigger-btn"
                title={t(lang, 'demosTitle')}
              >
                <FacilityIcon iconKey="star" size={13} strokeWidth={2.2} />
                <span>{t(lang, 'demosBtn')}</span>
              </button>
              <button
                onClick={() => setShowIntelDrawer(true)}
                className="station-pill hud-btn-inline"
                style={{ background: '#0ea5e9', color: '#ffffff', flexShrink: 0 }}
              >
                <FacilityIcon iconKey="intel" size={13} strokeWidth={2.2} />
                <span>{t(lang, 'intelBtn')}</span>
              </button>
              {isHubCollapsed && (
                <button
                  onClick={() => {
                    setDirectoryScope('all');
                    setIsFlipped(true);
                  }}
                  className="station-pill hud-btn-inline"
                  style={{ background: '#3b82f6', color: '#ffffff', flexShrink: 0 }}
                >
                  <FacilityIcon iconKey="list" size={13} strokeWidth={2.2} />
                  <span>{t(lang, 'routeBtn')}</span>
                </button>
              )}
            </div>

            {!isHubCollapsed && (
              <>
                <div className="loadout-strip" role="group" aria-label={lang === 'ja' ? '移動モード' : 'Traveler accessibility loadout'}>
                  {LOADOUT_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      className={`loadout-pill ${loadoutMode === mode.id ? 'active' : ''}`}
                      onClick={() => setLoadoutMode(mode.id)}
                    >
                      <FacilityIcon iconKey={HUD_ICON_MAP[mode.id] || 'standard'} size={14} />
                      <span>{stripEmojiPrefix(getLocalizedLoadoutLabel(mode, lang))}</span>
                    </button>
                  ))}
                </div>

                <div className="floor-strip">
                  <button
                    className={`hud-filter-chip ${activeFilters.length === 0 ? 'all-active' : ''}`}
                    onClick={() => {
                      setActiveFilters([]);
                      setTargetDest(null);
                      setActiveElevator(null);
                      setMultiFloorPlan(null);
                    }}
                  >
                    <FacilityIcon iconKey={activeFilters.length === 0 ? 'check' : 'reset'} size={13} />
                    <span>{activeFilters.length === 0 ? t(lang, 'allPins') : t(lang, 'reset')}</span>
                  </button>
                  {FILTER_CHIPS.map((chip) => {
                    const isSelected = activeFilters.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        className={`hud-filter-chip ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleFilter(chip.id)}
                      >
                        <FacilityIcon iconKey={HUD_ICON_MAP[chip.id] || 'elevator'} size={13} />
                        <span>{stripEmojiPrefix(getLocalizedFilterLabel(chip, lang))}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="station-strip">
                  {FLAGSHIP_KEYS.map((key) => (
                    <button
                      key={key}
                      className={`station-pill ${station === key ? 'active' : ''}`}
                      onClick={() => handleSelectStation(key, STATIONS[key].operators[0])}
                    >
                      {lang === 'ja' ? STATIONS[key].nameJa || STATIONS[key].name : STATIONS[key].name}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => setIsZenMode(!isZenMode)} className={`zen-toggle-btn hud-btn-inline ${isZenMode ? 'active' : ''}`} style={{ flex: 1 }}>
                    <FacilityIcon iconKey="zen" size={14} strokeWidth={2.2} />
                    <span>{isZenMode ? t(lang, 'exitZen') : t(lang, 'zen')}</span>
                  </button>
                  <button
                    onClick={() => setShowLabels(!showLabels)}
                    className="zen-toggle-btn hud-btn-inline"
                    style={{ flex: 1, background: showLabels ? '#0d9488' : '#334155' }}
                  >
                    <FacilityIcon iconKey="tag" size={14} strokeWidth={2.1} />
                    <span>{showLabels ? t(lang, 'signsOn') : t(lang, 'signsOff')}</span>
                  </button>
                  <button
                    onClick={handleCopyShareLink}
                    className="zen-toggle-btn hud-btn-inline"
                    style={{ flex: 0.9, background: '#1e293b', border: '1px solid #475569' }}
                    title={t(lang, 'copyCurrentLink')}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    <span>{t(lang, 'shareBtn')}</span>
                  </button>
                  <button
                    onClick={() => {
                      setDirectoryScope('all');
                      setIsFlipped(true);
                    }}
                    className="zen-toggle-btn hud-btn-inline"
                    style={{ flex: 1.15, background: '#3b82f6' }}
                  >
                    <FacilityIcon iconKey="layers" size={14} strokeWidth={2.2} />
                    <span>{t(lang, 'routesAndList')}</span>
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="facility-flip-side" style={{ color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
              <strong style={{ fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FacilityIcon iconKey="landmark" size={16} strokeWidth={2.2} style={{ color: '#38bdf8' }} />
                <span>{t(lang, 'routesTitle', activeStationDisplayName)}</span>
              </strong>
              <button
                onClick={() => setIsFlipped(false)}
                className="hud-btn-inline"
                style={{ background: '#334155', color: 'white', border: 'none', padding: '5px 11px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: 'bold', cursor: 'pointer' }}
              >
                <FacilityIcon iconKey="arrowLeft" size={13} strokeWidth={2.4} />
                <span>{t(lang, 'backToMap')}</span>
              </button>
            </div>

            <div className="directory-scope-tabs">
              <button
                className={`dir-scope-tab ${directoryScope === 'all' ? 'active' : ''}`}
                onClick={() => setDirectoryScope('all')}
              >
                <FacilityIcon iconKey="layers" size={12} strokeWidth={2.2} />
                <span>{t(lang, 'allFloorsAndExits', allFloorsDestinations.length)}</span>
              </button>
              <button
                className={`dir-scope-tab ${directoryScope === 'floor' ? 'active' : ''}`}
                onClick={() => setDirectoryScope('floor')}
              >
                <FacilityIcon iconKey="list" size={12} strokeWidth={2.2} />
                <span>{t(lang, 'floorOnly', getLocalizedFloorName(selectedFloor, lang), floorChecklist.length)}</span>
              </button>
            </div>

            <div style={{ maxHeight: '205px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {directoryScope === 'all' ? (
                allFloorsDestinations.map((dest) => {
                  const needsLift = selectedFloor !== 'ALL' && dest.floor !== selectedFloor;
                  return (
                    <div
                      key={dest.id}
                      onClick={() => startMultiFloorRoute(dest)}
                      style={{
                        background: '#1e293b', padding: '8px 12px', borderRadius: '12px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', cursor: 'pointer',
                        borderLeft: `4px solid ${getFloorColor(dest.floor)}`
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <span className={`list-icon-badge ${dest.isExit ? 'pin-exit-list' : dest.semanticClass}`}>
                          <FacilityIcon iconKey={dest.iconKey} size={16} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 'bold', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span>{lang === 'ja' && dest.nameJa ? `${dest.nameJa} (${dest.name})` : dest.nameJa ? `${dest.name} • ${dest.nameJa}` : dest.name}</span>
                            <span className="dir-floor-chip" style={{ background: getFloorColor(dest.floor) }}>
                              {formatFloor(dest.floor)}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.71rem', color: '#94a3b8' }}>
                            {getLocalizedKind(dest.kind, lang)} • {dest.isPaid ? t(lang, 'icPaidFull') : t(lang, 'freeFull')}
                          </div>
                        </div>
                      </div>
                      <span className={`dir-route-cta ${needsLift ? 'multi' : ''}`}>
                        {needsLift && <FacilityIcon iconKey="elevator" size={12} strokeWidth={2.3} />}
                        <span>{needsLift ? t(lang, 'liftRoute') : t(lang, 'routeAction')}</span>
                        <FacilityIcon iconKey="arrowRight" size={12} strokeWidth={2.4} />
                      </span>
                    </div>
                  );
                })
              ) : (
                floorChecklist.map((item) => {
                  const accessTag = item.properties.isElevator ? getElevatorStreetAccess(item.properties.levels) : null;
                  const accessText = accessTag
                    ? accessTag.isDirect
                      ? t(lang, 'directToStreet')
                      : (() => {
                          const nums = (item.properties.levels || []).map((l) => parseFloat(l)).filter((n) => !Number.isNaN(n));
                          const highest = nums.length > 0 ? Math.max(...nums) : -1;
                          return t(lang, 'transferRequired', formatFloor(String(highest)));
                        })()
                    : null;

                  return (
                    <div
                      key={item.properties.id}
                      onClick={() => {
                        setMultiFloorPlan(null);
                        if (item.geometry.type === 'Point') {
                          setTargetDest({
                            name: item.properties.name,
                            icon: item.properties.icon || '🛗',
                            iconKey: resolveIconKey(item.properties),
                            coords: item.geometry.coordinates,
                            isPaid: item.properties.isPaidZone,
                            isElevator: !!item.properties.isElevator,
                            levels: item.properties.levels
                          });
                          if (item.properties.isElevator) {
                            setActiveElevator({
                              name: item.properties.name,
                              coords: item.geometry.coordinates,
                              levels: item.properties.levels,
                              isPaid: item.properties.isPaidZone
                            });
                          }
                        }
                        setIsFlipped(false);
                      }}
                      style={{
                        background: '#1e293b', padding: '8px 12px', borderRadius: '12px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                        borderLeft: `4px solid ${getFloorColor(selectedFloor === 'ALL' ? '0' : selectedFloor)}`
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <span className={`list-icon-badge ${getPinSemanticClass(item)}`}>
                          <FacilityIcon facility={item.properties} size={16} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 'bold', fontSize: '0.86rem' }}>{item.properties.name}</div>
                          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                            {getLocalizedKind(item.properties.kind, lang)} • {item.properties.isPaidZone ? t(lang, 'icPaidFull') : t(lang, 'freeFull')}
                            {accessText ? ` • ${accessText}` : ''}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 'bold', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <span>{t(lang, 'routeAction')}</span>
                        <FacilityIcon iconKey="arrowRight" size={13} strokeWidth={2.4} />
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
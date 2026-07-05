/**
 * 地图标记系统 + 时间线引导
 *
 * 时间线完全由 config.js 驱动 ——
 *   有 timelineOrder + content.video → 时间线标记（三态：当前/已看/未来）
 *   有 timelineOrder 但没有 video   → 下一站备选（金色星标，全部解锁后出现）
 *   没有 timelineOrder             → 纯导航标记（如西安城市标记）
 */
const MarkerController = (() => {
  let mapRef = null;
  let onMarkerClick = null;
  let onVisitedChange = null;
  let onNextStopClick = null;

  const countryMarkers = [];
  const landmarkMarkers = [];
  const nextStopMarkers = [];
  let currentZoom = 0;

  // 时间线状态（localStorage 持久化）
  let visitedSet = new Set();

  // ================================================================
  //  时间线推导 —— 从 config 扫描所有标记，按 timelineOrder 排序
  // ================================================================

  /** 扫描所有 config，返回按 timelineOrder 排序的 ID 列表 */
  function buildTimelineOrder() {
    const items = [];
    const sources = [
      ...(MAP_CONFIG.countryMarkers || []),
      ...(MAP_CONFIG.xianLandmarks || []),
    ];
    sources.forEach(m => {
      if (m.timelineOrder != null && m.content && m.content.video) {
        items.push({ id: m.id, order: m.timelineOrder });
      }
    });
    items.sort((a, b) => a.order - b.order);
    return items.map(i => i.id);
  }

  /** 在所有 config 数组中查找标记数据 */
  function findMarkerData(id) {
    const all = [
      ...(MAP_CONFIG.countryMarkers || []),
      ...(MAP_CONFIG.xianLandmarks || []),
    ];
    return all.find(m => m.id === id) || null;
  }

  // ================================================================
  //  localStorage
  // ================================================================

  function loadVisited() {
    try {
      const raw = localStorage.getItem('anniversary_visited');
      if (raw) visitedSet = new Set(JSON.parse(raw));
    } catch (e) { visitedSet = new Set(); }
  }

  function saveVisited() {
    try {
      localStorage.setItem('anniversary_visited', JSON.stringify([...visitedSet]));
    } catch (e) { /* ignore */ }
  }

  function getCurrentId() {
    const order = buildTimelineOrder();
    for (const id of order) {
      if (!visitedSet.has(id)) return id;
    }
    return null;
  }

  function getMarkerState(id) {
    if (visitedSet.has(id)) return 'visited';
    if (id === getCurrentId()) return 'current';
    return 'future';
  }

  // ================================================================
  //  标记图标
  // ================================================================

  function createIcon(state, emoji) {
    const size = state === 'current' ? 52 : state === 'visited' ? 30 : 28;
    const opacity = state === 'future' ? 0.65 : 1;
    const cls = state === 'current' ? 'marker-current' : state === 'visited' ? 'marker-visited' : 'marker-future';

    return L.divIcon({
      className: `custom-marker ${cls}`,
      html: `<div class="marker-inner" style="width:${size}px;height:${size}px;font-size:${size*0.55}px;opacity:${opacity}">
              <span>${emoji || '❤️'}</span>
            </div>`,
      iconSize: [size, size],
      iconAnchor: [size/2, size/2],
      popupAnchor: [0, -size/2],
    });
  }

  function createPinIcon(state, emoji) {
    const size = state === 'current' ? 42 : state === 'visited' ? 28 : 20;
    const opacity = state === 'future' ? 0.35 : 1;

    return L.divIcon({
      className: `custom-marker pin-marker pin-${state}`,
      html: `<div class="pin-marker-inner" style="width:${size}px;height:${size}px;opacity:${opacity}">
              <span class="pin-icon-text" style="font-size:${size*0.5}px">${emoji || '📍'}</span>
            </div>`,
      iconSize: [size, size],
      iconAnchor: [size/2, size],
      popupAnchor: [0, -size],
    });
  }

  function createNextStopIcon(emoji) {
    const size = 38;
    return L.divIcon({
      className: 'custom-marker marker-nextstop',
      html: `<div class="nextstop-inner" style="width:${size}px;height:${size}px;font-size:${size*0.55}px">
              <span>${emoji || '🌟'}</span>
            </div>`,
      iconSize: [size, size],
      iconAnchor: [size/2, size/2],
      popupAnchor: [0, -size/2],
    });
  }

  // ================================================================
  //  Emoji 映射 —— 从 config 的 emoji 字段读取
  // ================================================================

  function getEmoji(id, state) {
    if (state === 'visited') return '✅';
    if (state === 'future') return '❤️';
    const data = findMarkerData(id);
    return (data && data.emoji) || '📍';
  }

  // ================================================================
  //  刷新所有标记图标
  // ================================================================

  function refreshAllMarkerIcons() {
    countryMarkers.forEach(({ marker, data }) => {
      if (data.clickAction === 'zoomIn') return;
      if (!data.timelineOrder) return; // 非时间线标记不刷新
      const state = getMarkerState(data.id);
      marker.setIcon(createIcon(state, getEmoji(data.id, state)));
    });

    landmarkMarkers.forEach(({ marker, data }) => {
      if (data.timelineOrder == null) return;
      const state = getMarkerState(data.id);
      marker.setIcon(createPinIcon(state, getEmoji(data.id, state)));
    });
  }

  // ================================================================
  //  标记为已访问
  // ================================================================

  function markVisited(id) {
    if (!id || visitedSet.has(id)) return;
    visitedSet.add(id);
    saveVisited();
    refreshAllMarkerIcons();

    if (!getCurrentId() && onVisitedChange) {
      onVisitedChange('all_done');
    }
  }

  function getVisitedSet() { return new Set(visitedSet); }
  function getCurrent() { return getCurrentId(); }

  // ================================================================
  //  获取时间线标记名称（供提示用）
  // ================================================================

  function getTimelineNames() {
    const names = {};
    const sources = [
      ...(MAP_CONFIG.countryMarkers || []),
      ...(MAP_CONFIG.xianLandmarks || []),
    ];
    sources.forEach(m => {
      if (m.timelineOrder != null && m.content && m.content.video) {
        names[m.id] = (m.emoji || '📍') + ' ' + m.name;
      }
    });
    return names;
  }

  // ================================================================
  //  初始化
  // ================================================================

  function init(map, onContentClick, onZoomInClick, onVisitedCb, onNextStopCb) {
    mapRef = map;
    onMarkerClick = onContentClick;
    onVisitedChange = onVisitedCb;
    onNextStopClick = onNextStopCb;
    loadVisited();

    // --- 国家/城市标记 ---
    MAP_CONFIG.countryMarkers.forEach(data => {
      // 纯导航标记（如西安城市标记）
      if (data.clickAction === 'zoomIn') {
        const icon = L.divIcon({
          className: 'custom-marker xian-city-marker',
          html: '<div class="xian-city-inner"><span>🏙️</span><span class="xian-label">西安</span></div>',
          iconSize: [60, 28],
          iconAnchor: [30, 14],
        });
        const marker = L.marker([data.lat, data.lng], { icon });
        marker.on('click', () => {
          mapRef.flyTo([data.lat, data.lng], data.zoomTo || 13, { duration: 0.8 });
          if (onZoomInClick) onZoomInClick();
        });
        countryMarkers.push({ id: data.id, marker, data });
        return;
      }

      // 下一站备选：有 timelineOrder 但没有 content.video
      if (data.timelineOrder != null && !(data.content && data.content.video)) {
        const icon = createNextStopIcon(data.emoji || '🌟');
        const marker = L.marker([data.lat, data.lng], { icon });
        marker.on('click', () => {
          if (onNextStopClick) onNextStopClick(data);
        });
        marker.bindTooltip(data.name, { direction: 'top', offset: [0, -30], className: 'marker-tooltip', opacity: 0.9 });
        nextStopMarkers.push({ marker, data });
        return;
      }

      // 时间线标记：有 timelineOrder + content.video
      if (data.clickAction === 'openPanel' || data.content) {
        const state = getMarkerState(data.id);
        const icon = createIcon(state, getEmoji(data.id, state));
        const marker = L.marker([data.lat, data.lng], { icon });

        marker.on('click', () => {
          if (data.content && onMarkerClick) onMarkerClick(data);
        });

        marker.bindTooltip(data.name, { direction: 'top', offset: [0, -30], className: 'marker-tooltip', opacity: 0.9 });
        countryMarkers.push({ id: data.id, marker, data });
      }
    });

    // --- 西安地标 ---
    MAP_CONFIG.xianLandmarks.forEach(data => {
      const state = getMarkerState(data.id);
      const icon = createPinIcon(state, getEmoji(data.id, state));
      const marker = L.marker([data.lat, data.lng], { icon });

      marker.on('click', () => {
        if (data.content && onMarkerClick) onMarkerClick(data);
      });

      marker.bindTooltip(data.name, { direction: 'top', offset: [0, -40], className: 'marker-tooltip', opacity: 0.9 });
      landmarkMarkers.push({ id: data.id, marker, data });
    });

    currentZoom = mapRef.getZoom();
    updateVisibility();

    mapRef.on('zoomend', () => {
      const z = mapRef.getZoom();
      if (z !== currentZoom) { currentZoom = z; updateVisibility(); }
    });

    // 页面刷新时如果已全部解锁，立即显示下一站标记
    if (!getCurrentId() && nextStopMarkers.length > 0) {
      showNextStops();
    }
  }

  // ================================================================
  //  缩放可见性
  // ================================================================

  function updateVisibility() {
    const zoom = currentZoom;
    countryMarkers.forEach(({ marker, data }) => {
      if (data.id === 'xian-city') {
        zoom < 11 ? marker.addTo(mapRef) : marker.removeFrom(mapRef);
      } else {
        if (!mapRef.hasLayer(marker)) marker.addTo(mapRef);
      }
    });
    landmarkMarkers.forEach(({ marker }) => {
      zoom >= 11 ? marker.addTo(mapRef) : marker.removeFrom(mapRef);
    });
    // 下一站标记也遵循缩放规则
    nextStopMarkers.forEach(({ marker }) => {
      if (zoom >= 3 && mapRef.hasLayer(marker)) {
        // already visible, keep
      } else if (zoom < 3 && mapRef.hasLayer(marker)) {
        marker.removeFrom(mapRef);
      }
    });
  }

  // ================================================================
  //  显示下一站标记（全部解锁后调用）
  // ================================================================

  function showNextStops() {
    const zoom = currentZoom;
    nextStopMarkers.forEach(({ marker }) => {
      if (zoom >= 3 && !mapRef.hasLayer(marker)) {
        marker.addTo(mapRef);
      }
    });
  }

  function getAllMarkerData() {
    return [...countryMarkers, ...landmarkMarkers].map(m => ({
      id: m.data.id, state: getMarkerState(m.data.id), marker: m.marker, data: m.data,
    }));
  }

  return {
    init, updateVisibility, markVisited,
    getVisitedSet, getCurrent, getTimelineNames,
    refreshAllMarkerIcons, getAllMarkerData, showNextStops,
  };
})();

/**
 * 地图初始化 + 控件管理模块
 * 多瓦片源自动切换，适配国内网络
 */
const MapController = (() => {
  let map = null;
  let currentTileLayer = null;

  // 瓦片源列表（按优先级排列，国内优先）
  const TILE_SOURCES = [
    {
      name: '高德地图',
      url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
      opt: { maxZoom: 18, subdomains: '1234' },
    },
    {
      name: 'OpenStreetMap FR',
      url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',
      opt: { maxZoom: 18 },
    },
    {
      name: 'OpenStreetMap',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      opt: { maxZoom: 18 },
    },
  ];

  function init() {
    // 创建地图
    map = L.map('map', {
      center: MAP_CONFIG.initialCenter,
      zoom: MAP_CONFIG.initialZoom,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      touchZoom: true,
      doubleClickZoom: true,
      dragging: true,
      maxBounds: MAP_CONFIG.maxBounds || undefined,
      maxBoundsViscosity: 0.8,
      maxZoom: 18,
      minZoom: 3,
    });

    // 设置地图背景色（瓦片加载失败时也能看到底色）
    map.getContainer().style.background = '#F5F0E8';

    // 尝试加载瓦片
    tryTileSource(0);

    // 点击地图空白处关闭面板
    map.on('click', () => {
      if (PanelController.getIsOpen()) {
        PanelController.close();
      }
    });

    return map;
  }

  /**
   * 依次尝试瓦片源，直到找到一个可用的
   */
  function tryTileSource(index) {
    if (index >= TILE_SOURCES.length) {
      console.warn('所有瓦片源均无法加载，使用纯色背景地图');
      // 功能正常，只是没有地图底图
      return;
    }

    const src = TILE_SOURCES[index];

    // 移除之前的图层
    if (currentTileLayer) {
      map.removeLayer(currentTileLayer);
    }

    // 创建新图层
    currentTileLayer = L.tileLayer(src.url, {
      ...src.opt,
    });

    // 设置超时检测
    let tileLoaded = false;
    const timeout = setTimeout(() => {
      if (!tileLoaded) {
        console.warn('瓦片源超时: ' + src.name + '，尝试下一个…');
        tryTileSource(index + 1);
      }
    }, 8000);

    // 监听第一个瓦片加载成功
    currentTileLayer.on('load', () => {
      if (!tileLoaded) {
        tileLoaded = true;
        clearTimeout(timeout);
        console.log('瓦片源就绪: ' + src.name);
      }
    });

    currentTileLayer.on('tileerror', () => {
      // 瓦片加载错误静默处理
    });

    currentTileLayer.addTo(map);
  }

  function bindControls() {
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      map.zoomIn();
    });
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      map.zoomOut();
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
      PanelController.close();
      map.flyTo(MAP_CONFIG.initialCenter, MAP_CONFIG.initialZoom, {
        duration: 1.0,
      });
    });

    map.getContainer().addEventListener('dblclick', (e) => {
      e.preventDefault();
    });
  }

  function getMap() {
    return map;
  }

  return { init, bindControls, getMap };
})();

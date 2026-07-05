/**
 * 底部内容面板模块
 * 处理面板的打开/关闭、内容填充、手势拖拽关闭
 */
const PanelController = (() => {
  let mapRef = null;
  let isOpen = false;
  let currentMarkerData = null;
  let onViewedCallback = null;

  // DOM 缓存
  let panel, overlay, title, subtitle, date;

  // 手势拖拽相关
  let touchStartY = 0;
  let touchCurrentY = 0;
  let isDragging = false;
  let panelStartTransform = 0;

  function init(map, onViewed) {
    mapRef = map;
    onViewedCallback = onViewed;

    // 缓存 DOM
    panel = document.getElementById('panel');
    overlay = document.getElementById('panel-overlay');
    title = document.getElementById('panel-title');
    subtitle = document.getElementById('panel-subtitle');
    date = document.getElementById('panel-date');

    // 点击遮罩关闭
    overlay.addEventListener('click', close);

    // 手势拖拽关闭
    panel.addEventListener('touchstart', onTouchStart, { passive: false });
    panel.addEventListener('touchmove', onTouchMove, { passive: false });
    panel.addEventListener('touchend', onTouchEnd);

    // 处理面板内部滚动：只有在面板滚动到顶部且继续下拉时才触发关闭手势
    const panelContent = panel.querySelector('.panel-content');
    panelContent.addEventListener('scroll', () => {
      // 如果面板内容滚动了，取消拖拽
      if (panelContent.scrollTop > 0) {
        isDragging = false;
      }
    });
  }

  /**
   * 打开面板并加载内容
   * @param {Object} markerData - 标记数据（来自 config.js）
   */
  function open(markerData) {
    if (!markerData || !markerData.content) return;

    const isSwitching = isOpen && currentMarkerData !== markerData;

    currentMarkerData = markerData;
    const content = markerData.content;

    // 填充内容
    title.textContent = content.title || '';
    subtitle.textContent = content.subtitle || '';
    date.textContent = content.date || '';

    // 滚动面板内容到顶部
    const panelContent = panel.querySelector('.panel-content');
    if (panelContent) panelContent.scrollTop = 0;

    // 设置视频
    if (content.video) {
      VideoController.setup(content.video, content.poster || null);
    }

    // 设置照片轮播
    if (content.photos && content.photos.length > 0) {
      GalleryController.setupCarousel(content.photos);
    } else {
      GalleryController.setupCarousel([]);
    }

    // 显示面板
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    overlay.classList.add('show');
    isOpen = true;

    // 触发"已浏览"回调 → 时间线推进
    if (onViewedCallback && markerData.id) {
      setTimeout(() => onViewedCallback(markerData.id), 500);
    }

    // 地图平移到标记位置，让标记显示在面板上方
    if (mapRef && markerData.lat && markerData.lng) {
      panMapToShowMarker(markerData.lat, markerData.lng);
    }
  }

  /** 关闭面板 */
  function close() {
    if (!isOpen) return;

    VideoController.pause();
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('show');
    isOpen = false;
    currentMarkerData = null;

    // 恢复面板位置（如果有拖拽偏移）
    panel.style.transform = '';
    panel.style.transition = '';
  }

  /**
   * 平移地图使标记显示在面板上方可视区域
   */
  function panMapToShowMarker(lat, lng) {
    if (!mapRef) return;

    const mapSize = mapRef.getSize();
    // 面板占 55vh，我们希望标记在可见区域（上方 45vh）的 40% 处
    const visibleHeight = mapSize.y * 0.45; // 45vh
    const targetY = visibleHeight * 0.4;    // 在可见区域的 40% 处
    const centerY = mapSize.y / 2;
    const offsetY = targetY - centerY;

    const point = mapRef.latLngToContainerPoint([lat, lng]);
    point.y += offsetY;
    const newCenter = mapRef.containerPointToLatLng(point);

    mapRef.flyTo(newCenter, Math.max(mapRef.getZoom(), 10), {
      duration: 0.6,
    });
  }

  // --- 手势拖拽 ---

  function onTouchStart(e) {
    if (!isOpen) return;

    // 只从面板手柄或面板顶部区域开始拖拽
    const panelContent = panel.querySelector('.panel-content');
    if (panelContent && panelContent.scrollTop > 5) return;

    touchStartY = e.touches[0].clientY;
    touchCurrentY = touchStartY;
    isDragging = true;
    panelStartTransform = 0;

    // 移除过渡以实现即时跟手
    panel.style.transition = 'none';
  }

  function onTouchMove(e) {
    if (!isDragging) return;

    touchCurrentY = e.touches[0].clientY;
    const deltaY = touchCurrentY - touchStartY;

    // 只允许向下拖（deltaY > 0）
    if (deltaY < 0) {
      // 向上拖：限制最多 20px
      const limitedUp = Math.max(deltaY, -20);
      panel.style.transform = `translateY(${limitedUp}px)`;
      return;
    }

    // 向下拖：跟手
    panel.style.transform = `translateY(${deltaY}px)`;

    // 调整遮罩透明度
    const progress = Math.min(deltaY / (panel.offsetHeight * 0.5), 1);
    overlay.style.opacity = 1 - progress * 0.8;
  }

  function onTouchEnd() {
    if (!isDragging) return;

    const deltaY = touchCurrentY - touchStartY;
    const threshold = panel.offsetHeight * 0.25; // 拖拽超过 25% 关闭

    // 恢复过渡
    panel.style.transition = '';

    if (deltaY > threshold) {
      // 拖够了，关闭
      panel.style.transform = '';
      close();
    } else {
      // 弹回
      panel.style.transform = 'translateY(0)';
    }

    // 恢复遮罩
    overlay.style.opacity = '';
    isDragging = false;
  }

  function getIsOpen() {
    return isOpen;
  }

  function getCurrentMarker() {
    return currentMarkerData;
  }

  return { init, open, close, getIsOpen, getCurrentMarker };
})();

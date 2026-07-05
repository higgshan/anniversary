/**
 * 主入口 — 初始化所有模块，连接时间线系统
 */
(function () {
  'use strict';

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

  function bootstrap() {
    // 1. 初始化地图
    const map = MapController.init();
    MapController.bindControls();

    // 2. 初始化面板（传入"已浏览"回调）
    PanelController.init(map, (markerId) => {
      // 标记为已访问 → 触发标记状态更新
      MarkerController.markVisited(markerId);
      // 显示当前进度提示
      updateProgressHint();
    });

    // 3. 初始化标记系统（传入各种回调）
    MarkerController.init(
      map,
      // 有内容标记点击 → 打开面板
      (markerData) => { PanelController.open(markerData); },
      // 西安城市标记点击 → 已放大
      () => { updateMapHint('📍 点击地标查看回忆'); },
      // 全部看完回调
      (event) => {
        if (event === 'all_done') {
          MarkerController.showNextStops();
          updateMapHint('🌟 下一站，想去哪里？点击星标投票吧！');
        }
      },
      // 下一站标记点击 → 打开面板
      (markerData) => {
        PanelController.open(markerData);
      }
    );

    // 4. 初始化音乐
    if (MAP_CONFIG.bgm && MAP_CONFIG.bgm.src) {
      MusicController.init(MAP_CONFIG.bgm.src);
    } else {
      MusicController.init(null);
    }

    // 5. 设置标题
    document.querySelector('.header-title').textContent = MAP_CONFIG.appTitle || '我们的世界';

    // 6. 初始进度提示
    updateProgressHint();

    map.whenReady(() => {
      document.body.style.background = '';
    });

    // 7. 键盘支持
    document.addEventListener('keydown', (e) => {
      switch (e.key) {
        case 'Escape':
          PanelController.close();
          GalleryController.closeLightbox();
          break;
        case '+': case '=': map.zoomIn(); break;
        case '-': map.zoomOut(); break;
        case '0':
          map.flyTo(MAP_CONFIG.initialCenter, MAP_CONFIG.initialZoom, { duration: 1.0 });
          PanelController.close();
          break;
      }
    });

    console.log('💝 我们的世界 — 时间线模式已就绪');
  }

  /** 更新地图提示：显示当前该去哪 */
  function updateProgressHint() {
    const hint = document.getElementById('map-hint');
    if (!hint) return;

    const current = MarkerController.getCurrent();
    const visited = MarkerController.getVisitedSet();
    const names = MarkerController.getTimelineNames();

    let msg = '';
    if (!current) {
      msg = '🌟 全部足迹已解锁！投一票给下一站吧 ⭐';
    } else if (visited.size === 0) {
      const firstName = Object.values(names)[0] || '第一站';
      msg = `👆 点击闪烁的 ${firstName}，从故事开始的地方看起`;
    } else {
      msg = `👉 下一步：${names[current] || current}`;
    }

    hint.textContent = msg;
    hint.style.animation = 'none';
    hint.offsetHeight;
    hint.style.animation = 'hintFade 5s ease forwards';
  }

  function updateMapHint(text) {
    const hint = document.getElementById('map-hint');
    if (!hint) return;
    hint.textContent = text;
    hint.style.animation = 'none';
    hint.offsetHeight;
    hint.style.animation = 'hintFade 4s ease forwards';
  }
})();

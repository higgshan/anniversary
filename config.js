/**
 * 我们的世界 — 配置文件
 * =================================
 * 🔧 这就是你需要修改的全部内容。
 *    替换文件路径、改日期、改坐标，其他代码不用动。
 *
 * 📍 查经纬度：打开 Google Maps，右键地点 → 复制经纬度
 *    或访问 https://lbs.amap.com/tools/picker 直接点击取坐标
 *
 * ============================================================
 * 📋 如何添加新地点（比如去了韩国之后）：
 * ============================================================
 *
 *   只需要做两件事：
 *
 *   1️⃣ 把素材放进文件夹：
 *     assets/videos/korea.mp4          ← 视频
 *     assets/photos/korea/01.jpg       ← 照片
 *     assets/photos/korea/02.jpg
 *     ...
 *
 *   2️⃣ 在这个文件里修改对应条目，加上 video 和 photos：
 *
 *     修改前（只是"下一站备选"，金色星标）：
 *       {
 *         id: 'korea', timelineOrder: 6, name: '韩国',
 *         lat: 37.5665, lng: 126.9780,
 *         content: {
 *           title: '🇰🇷 韩国 · 下一站备选',
 *           subtitle: '...',
 *           date: '🗳️ 投一票给韩国',
 *           // 👈 没有 video 字段 → 系统认为是"计划中"
 *         },
 *       },
 *
 *     修改后（去过啦，有视频和照片，正式加入时间线）：
 *       {
 *         id: 'korea', timelineOrder: 6, name: '韩国',
 *         lat: 37.5665, lng: 126.9780,
 *         clickAction: 'openPanel',
 *         content: {
 *           title: '🇰🇷 韩国 · 首尔之旅',
 *           subtitle: '2026年X月，...',
 *           date: '2026.XX.XX',
 *           video: 'assets/videos/korea.mp4',        // ← 加了这行
 *           poster: 'assets/posters/korea.jpg',
 *           photos: [                                  // ← 加了照片列表
 *             'assets/photos/korea/01.jpg',
 *             'assets/photos/korea/02.jpg',
 *           ],
 *         },
 *       },
 *
 *   ✅ 保存刷新，韩国自动出现在时间线里，标记变为心跳动画引导浏览！
 *
 *   要添加一个全新的下一站备选？在 countryMarkers 末尾照抄一个条目，
 *   timelineOrder 递增，不写 video 字段即可。
 */

const MAP_CONFIG = {

  // ==========================================
  // 🌍 全局设置
  // ==========================================

  // 顶部标题栏显示的文字
  appTitle: '我们的世界',

  // 结婚纪念日
  anniversary: '2024.09.17',

  // 地图初始视角
  initialCenter: [34.3, 112.0],   // 中心偏东，同时看到西安、宁波和日本
  initialZoom: 5,

  // 地图拖动边界
  maxBounds: [
    [-10, 70],
    [55, 150],
  ],

  // 背景音乐
  bgm: {
    src: 'assets/music/bgm.mp3',
    title: '我们的歌',
  },

  // ==========================================
  // 📍 西安地标（放大到 zoom ≥ 11 时出现）
  //    timelineOrder 决定浏览顺序，video 字段决定是否已去过
  // ==========================================
  xianLandmarks: [
    {
      id: 'xian-wedding',
      emoji: '💒',
      timelineOrder: 2,
      name: '金花大酒店',
      lat: 34.2690,
      lng: 108.9640,
      clickAction: 'openPanel',
      content: {
        title: '💒 金花大酒店 · 我们的婚礼',
        subtitle: '2024年9月17日，西安新城区。\n穿上西装和婚纱，在亲朋好友的见证下，\n我们许下了一生的承诺。',
        date: '2024.09.17',
        video: 'assets/videos/xian-wedding.mp4',
        poster: 'assets/posters/xian-wedding.jpg',
        photos: [
          'assets/photos/xian-wedding/01.jpg',
          'assets/photos/xian-wedding/02.jpg',
          'assets/photos/xian-wedding/03.jpg',
          'assets/photos/xian-wedding/04.jpg',
          'assets/photos/xian-wedding/05.jpg',
          'assets/photos/xian-wedding/06.jpg',
        ],
      },
    },
  ],

  // ==========================================
  // 🌏 城市/国家标记（zoom ≥ 3 时可见）
  //
  //   关键字段说明：
  //     timelineOrder : 浏览顺序（1,2,3...），有此字段 + video → 时间线标记
  //     video         : 视频路径。有这个 → 已去过/正式内容
  //                     没有这个 → "下一站备选"（全部解锁后金色星标出现）
  // ==========================================
  countryMarkers: [
    // ==================== 时间线 · 已有足迹 ====================

    // ---- ① 宁波：结婚微电影拍摄地 ----
    {
      id: 'ningbo',
      emoji: '🎬',
      timelineOrder: 1,
      name: '宁波',
      lat: 29.8683,
      lng: 121.5440,
      clickAction: 'openPanel',
      content: {
        title: '🎬 宁波 · 爱的微电影',
        subtitle: '2024年4月17日—21日，浙江宁波。\n我们拍了属于我们的结婚微电影，\n用镜头定格爱情最美的模样。',
        date: '2024.04.17 — 04.21',
        video: 'assets/videos/ningbo.mp4',
        poster: 'assets/posters/ningbo.jpg',
        photos: [
          'assets/photos/ningbo/01.jpg',
          'assets/photos/ningbo/02.jpg',
          'assets/photos/ningbo/03.jpg',
          'assets/photos/ningbo/04.jpg',
          'assets/photos/ningbo/05.jpg',
          'assets/photos/ningbo/06.jpg',
        ],
      },
    },

    // ---- 西安（城市标记：点击放大查看金花大酒店） ----
    //     没有 timelineOrder → 不参与时间线，仅作为地图导览标记
    {
      id: 'xian-city',
      name: '西安 · 我们的城',
      lat: 34.3416,
      lng: 108.9398,
      clickAction: 'zoomIn',
      zoomTo: 13,
    },

    // ---- ③ 日本（大阪 → 奈良 → 东京）蜜月 ----
    {
      id: 'japan',
      emoji: '🇯🇵',
      timelineOrder: 3,
      name: '日本',
      lat: 34.6937,
      lng: 135.5023,
      clickAction: 'openPanel',
      content: {
        title: '🇯🇵 日本 · 蜜月之旅',
        subtitle: '2025年5月4日—14日，大阪 → 奈良 → 东京。\n穿过千本鸟居，漫步奈良公园，\n在东京塔下拥抱，这是我们最甜蜜的旅行。',
        date: '2025.05.04 — 05.14',
        video: 'assets/videos/japan.mp4',
        poster: 'assets/posters/japan.jpg',
        photos: [
          'assets/photos/japan/01.jpg',
          'assets/photos/japan/02.jpg',
          'assets/photos/japan/03.jpg',
          'assets/photos/japan/04.jpg',
          'assets/photos/japan/05.jpg',
          'assets/photos/japan/06.jpg',
          'assets/photos/japan/07.jpg',
          'assets/photos/japan/08.jpg',
          'assets/photos/japan/09.jpg',
          'assets/photos/japan/10.jpg',
        ],
      },
    },

    // ---- ④ 新加坡：年假旅行第一站 ----
    {
      id: 'singapore',
      emoji: '🇸🇬',
      timelineOrder: 4,
      name: '新加坡',
      lat: 1.3521,
      lng: 103.8198,
      clickAction: 'openPanel',
      content: {
        title: '🇸🇬 新加坡 · 狮城漫游',
        subtitle: '2026年5月，年假旅行的第一站。\n滨海湾的夜景、鱼尾狮的水花、\n和你一起走过的每一条街，都闪着光。',
        date: '2026.05.10 — 05.16',
        video: 'assets/videos/singapore.mp4',
        poster: 'assets/posters/singapore.jpg',
        photos: [
          'assets/photos/singapore/01.jpg',
          'assets/photos/singapore/02.jpg',
          'assets/photos/singapore/03.jpg',
          'assets/photos/singapore/04.jpg',
          'assets/photos/singapore/05.jpg',
          'assets/photos/singapore/06.jpg',
          'assets/photos/singapore/07.jpg',
          'assets/photos/singapore/08.jpg',
        ],
      },
    },

    // ---- ⑤ 马来西亚（马六甲 → 吉隆坡）：年假旅行第二站 ----
    {
      id: 'malaysia',
      emoji: '🇲🇾',
      timelineOrder: 5,
      name: '马来西亚',
      lat: 3.1390,
      lng: 101.6869,
      clickAction: 'openPanel',
      content: {
        title: '🇲🇾 马来西亚 · 马六甲到吉隆坡',
        subtitle: '2026年5月，从马六甲的古城风情，\n到吉隆坡双子塔的壮丽，\n一路上有你，风景才完整。',
        date: '2026.05.10 — 05.16',
        video: 'assets/videos/malaysia.mp4',
        poster: 'assets/posters/malaysia.jpg',
        photos: [
          'assets/photos/malaysia/01.jpg',
          'assets/photos/malaysia/02.jpg',
          'assets/photos/malaysia/03.jpg',
          'assets/photos/malaysia/04.jpg',
          'assets/photos/malaysia/05.jpg',
          'assets/photos/malaysia/06.jpg',
          'assets/photos/malaysia/07.jpg',
          'assets/photos/malaysia/08.jpg',
        ],
      },
    },

    // ==================== 🌟 下一站 · 想去哪里？ ====================
    //   有 timelineOrder 但没有 video 字段 → 计划中的目的地
    //   去过之后，加上 video + photos，就自动进入时间线！
    //
    //   例如去完韩国，只需在这个条目里加入：
    //     video: 'assets/videos/korea.mp4',
    //     poster: 'assets/posters/korea.jpg',
    //     photos: ['assets/photos/korea/01.jpg', ...],
    //   然后改一下 title/date，保存 — 搞定。

    // ---- ⑥ 韩国 ----
    {
      id: 'korea',
      emoji: '🇰🇷',
      timelineOrder: 6,
      name: '韩国',
      lat: 37.5665,
      lng: 126.9780,
      // 没有 clickAction: 'openPanel' → 但下一站面板仍可点击查看
      // 没有 content.video       → 系统识别为"计划中"
      content: {
        title: '🇰🇷 韩国 · 下一站备选',
        subtitle: '首尔的街头美食，济州岛的碧海蓝天，\n韩剧里的浪漫场景，等我们一起去体验。',
        date: '🗳️ 投一票给韩国',
        // 🚀 去过之后在这里加 video + poster + photos
      },
    },

    // ---- ⑦ 马尔代夫 ----
    {
      id: 'maldives',
      emoji: '🇲🇻',
      timelineOrder: 7,
      name: '马尔代夫',
      lat: 4.1755,
      lng: 73.5093,
      content: {
        title: '🇲🇻 马尔代夫 · 下一站备选',
        subtitle: '水清沙白的印度洋珍珠，\n在水上木屋醒来，面朝大海，春暖花开。',
        date: '🗳️ 投一票给马尔代夫',
      },
    },

    // ---- ⑧ 宝鸡 ----
    {
      id: 'baoji',
      emoji: '🏔️',
      timelineOrder: 8,
      name: '宝鸡',
      lat: 34.3618,
      lng: 107.2377,
      content: {
        title: '🇨🇳 宝鸡 · 下一站备选',
        subtitle: '秦岭脚下的小城，青铜器的故乡，\n一起去寻找被时光沉淀的故事。',
        date: '🗳️ 投一票给宝鸡',
      },
    },
  ],
};

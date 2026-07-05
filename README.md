# 💝 我们的世界

一个为结婚纪念日制作的互动地图页面。通过缩放地图探索我们的足迹——缩小查看日本、新加坡、马来西亚，放大查看西安的具体地标。点击任意标记即可查看视频和照片回忆。

## 🚀 快速开始

### 本地预览

直接在浏览器中打开 `index.html` 即可预览。

推荐使用 **Live Server** 或类似工具启动本地服务器（因为视频和地图瓦片加载需要 HTTP 协议）：

```bash
# 使用 Python
python -m http.server 8080

# 使用 Node.js
npx serve .
```

然后用手机连接同一 WiFi，访问 `http://你的电脑IP:8080` 即可在手机上预览。

### 部署到 GitHub Pages

```bash
# 1. 初始化仓库
cd anniversary
git init
git add .
git commit -m "💝 我们的世界"

# 2. 推送到 GitHub
git remote add origin https://github.com/你的用户名/anniversary.git
git branch -M main
git push -u origin main

# 3. 在 GitHub 仓库 Settings → Pages 中：
#    - Source: Deploy from a branch
#    - Branch: main, / (root)
#    - 点击 Save

# 4. 等待 1-2 分钟，访问：
#    https://你的用户名.github.io/anniversary/
```

---

## 📁 素材替换指南

你只需要做两件事：**替换文件** 和 **修改配置**。

### 1. 替换文件

将所有素材文件放入对应目录：

```
assets/
├── music/
│   └── bgm.mp3              ← 背景音乐
├── videos/
│   ├── ningbo.mp4           ← ① 宁波·微电影
│   ├── xian-wedding.mp4     ← ② 西安·婚礼
│   ├── japan.mp4            ← ③ 日本·蜜月
│   ├── singapore.mp4        ← ④ 新加坡·年假旅行
│   └── malaysia.mp4         ← ⑤ 马来西亚·年假旅行
├── photos/
│   ├── ningbo/              ← ① 宁波照片
│   ├── xian-wedding/        ← ② 婚礼照片
│   ├── japan/               ← ③ 日本照片
│   ├── singapore/           ← ④ 新加坡照片
│   └── malaysia/            ← ⑤ 马来西亚照片
└── posters/                 ← 视频封面图（可选）
    ├── ningbo.jpg
    ├── xian-wedding.jpg
    ├── japan.jpg
    ├── singapore.jpg
    └── malaysia.jpg
```

### 2. 修改 config.js

打开 `config.js`，修改以下内容：

- **纪念日日期**：修改 `anniversary` 字段
- **各标记的标题/文案**：修改每个 `content` 中的 `title`、`subtitle`、`date`
- **照片列表**：在每个 `content.photos` 数组中列出照片路径
- **背景音乐**：修改 `bgm.src` 指向你的音乐文件

### 3. 视频压缩建议

视频文件建议压缩到 720p 以加快移动端加载：

```bash
ffmpeg -i input.mp4 -vf scale=1280:720 -c:v libx264 -crf 28 -preset fast -c:a aac -b:a 96k output.mp4
```

---

## 🗺️ 如何修改标记位置

在 `config.js` 中修改每个标记的 `lat`（纬度）和 `lng`（经度）。

获取经纬度：
1. 打开 [Google Maps](https://maps.google.com)
2. 搜索地点
3. 右键点击 → "这是哪里？"
4. 底部会显示经纬度，例如 `34.3416, 108.9398`

### 添加更多西安地标

在 `config.js` 的 `xianLandmarks` 数组中添加：

```javascript
{
  id: 'xian-xxx',           // 唯一 ID
  name: '地点名称',          // 地图上显示的名称
  lat: 34.xxxx,             // 纬度
  lng: 108.xxxx,            // 经度
  content: {
    title: '💕 地点标题',
    subtitle: '一段温暖的描述',
    date: '20XX.XX',
    video: 'assets/videos/xxx.mp4',
    poster: 'assets/posters/xxx.jpg',
    photos: [
      'assets/photos/xxx/01.jpg',
      // ...更多照片
    ],
  },
}
```

---

## 🎨 自定义颜色

在 `css/style.css` 顶部的 `:root` 中修改 CSS 变量：

```css
--color-primary: #FF6B6B;     /* 主题色（爱心标记、按钮） */
--color-secondary: #4ECDC4;   /* 辅助色（地标标记） */
--color-accent: #FFE66D;      /* 点缀色 */
```

---

## 📱 兼容性

- ✅ iOS Safari（iOS 12+）
- ✅ 微信内置浏览器（iOS + Android）
- ✅ Android Chrome
- ✅ 桌面浏览器（Chrome / Safari / Edge）

---

## 🛠️ 技术栈

- [Leaflet.js](https://leafletjs.com/) — 开源地图库
- [Swiper.js](https://swiperjs.com/) — 触摸滑动组件
- [CartoDB](https://carto.com/) — 地图瓦片服务
- 原生 HTML/CSS/JS — 零构建工具，零依赖安装

---

## 📄 License

纯个人项目，仅供自己使用。

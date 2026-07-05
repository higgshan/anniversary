/**
 * 视频播放控制模块
 * 处理移动端兼容性（playsinline, x5 内核等）
 */
const VideoController = (() => {
  let currentVideo = null;
  let currentPoster = null;
  let currentPlayBtn = null;
  let isPlaying = false;

  /**
   * 初始化视频区
   * @param {string} videoSrc - 视频文件路径
   * @param {string} posterSrc - 封面图路径（暂未使用图片，用渐变背景）
   */
  function setup(videoSrc, posterSrc) {
    // 清理之前的视频
    cleanup();

    const video = document.getElementById('panel-video');
    const poster = document.getElementById('video-poster');
    const playBtn = document.getElementById('video-play-btn');
    const wrapper = document.getElementById('panel-video-wrapper');

    // 重置状态
    poster.style.display = 'flex';
    video.style.display = 'none';
    video.pause();
    video.removeAttribute('src');

    // 如果有封面图，设置背景
    if (posterSrc) {
      const placeholder = poster.querySelector('.video-placeholder');
      if (placeholder) {
        placeholder.style.backgroundImage = `url(${posterSrc})`;
        placeholder.style.backgroundSize = 'cover';
        placeholder.style.backgroundPosition = 'center';
      }
    }

    // 设置视频源
    video.src = videoSrc;
    video.load();

    // 点击播放按钮
    const onPlay = () => {
      poster.style.display = 'none';
      video.style.display = 'block';
      video.play().catch(err => {
        console.warn('视频播放失败:', err);
        // 某些浏览器需要静音播放
        video.muted = true;
        video.play();
      });
      isPlaying = true;
    };

    playBtn.onclick = (e) => {
      e.stopPropagation();
      onPlay();
    };

    // 点击视频区也可以播放
    poster.onclick = onPlay;

    // 视频播放结束
    video.onended = () => {
      poster.style.display = 'flex';
      video.style.display = 'none';
      isPlaying = false;
    };

    currentVideo = video;
    currentPoster = poster;
    currentPlayBtn = playBtn;
  }

  /** 暂停并重置视频 */
  function pause() {
    if (currentVideo) {
      currentVideo.pause();
      if (currentPoster) {
        currentPoster.style.display = 'flex';
      }
      if (currentVideo) {
        currentVideo.style.display = 'none';
      }
      isPlaying = false;
    }
  }

  /** 清理资源 */
  function cleanup() {
    if (currentVideo) {
      currentVideo.pause();
      currentVideo.removeAttribute('src');
      currentVideo.onended = null;
    }
    if (currentPoster) {
      currentPoster.onclick = null;
    }
    if (currentPlayBtn) {
      currentPlayBtn.onclick = null;
    }
    currentVideo = null;
    currentPoster = null;
    currentPlayBtn = null;
    isPlaying = false;
  }

  return { setup, pause, cleanup, isPlaying: () => isPlaying };
})();

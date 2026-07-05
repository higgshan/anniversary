/**
 * 照片轮播 + 全屏 Lightbox 模块
 */
const GalleryController = (() => {
  let photoSwiper = null;
  let lightboxSwiper = null;
  let currentPhotos = [];

  /**
   * 在面板内创建照片轮播
   * @param {string[]} photos - 照片路径数组
   */
  function setupCarousel(photos) {
    currentPhotos = photos;

    // 销毁旧实例
    if (photoSwiper) {
      photoSwiper.destroy(true, true);
      photoSwiper = null;
    }

    // 清空并重建 slides
    const wrapper = document.getElementById('swiper-wrapper');
    wrapper.innerHTML = '';

    if (!photos || photos.length === 0) {
      wrapper.innerHTML = `
        <div class="swiper-slide" style="width:72vw;max-width:260px;aspect-ratio:3/4;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);display:flex;align-items:center;justify-content:center;background:#F8F8F8;">
          <span style="font-size:40px;">📸</span>
        </div>`;
    } else {
      photos.forEach(src => {
        const slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.style.cssText = 'width:72vw;max-width:260px;aspect-ratio:3/4;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);';
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        // 图片加载失败时显示占位
        img.onerror = function() {
          this.style.display = 'none';
          slide.style.background = 'linear-gradient(135deg, #FFEAA7, #FDCB6E)';
          slide.style.display = 'flex';
          slide.style.alignItems = 'center';
          slide.style.justifyContent = 'center';
          slide.innerHTML = '<span style="font-size:32px;">📸</span>';
        };
        slide.appendChild(img);
        wrapper.appendChild(slide);
      });
    }

    // 初始化 Swiper
    photoSwiper = new Swiper('#photo-swiper', {
      slidesPerView: 'auto',
      spaceBetween: 12,
      freeMode: true,
      watchSlidesProgress: true,
      resistance: true,
      resistanceRatio: 0.85,
      scrollbar: {
        el: '.swiper-scrollbar',
        draggable: true,
      },
      // 点击照片 → 打开 lightbox
      on: {
        click(swiper) {
          const index = swiper.clickedIndex;
          if (index >= 0 && currentPhotos.length > 0) {
            openLightbox(index);
          }
        },
      },
    });
  }

  /**
   * 打开全屏 Lightbox
   * @param {number} startIndex - 起始照片索引
   */
  function openLightbox(startIndex) {
    if (currentPhotos.length === 0) return;

    const lightbox = document.getElementById('lightbox');
    const wrapper = document.getElementById('lightbox-wrapper');
    const counter = document.getElementById('lightbox-counter');

    // 销毁旧 lightbox swiper
    if (lightboxSwiper) {
      lightboxSwiper.destroy(true, true);
      lightboxSwiper = null;
    }

    // 构建 slides
    wrapper.innerHTML = '';
    currentPhotos.forEach(src => {
      const slide = document.createElement('div');
      slide.className = 'swiper-slide';
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      slide.appendChild(img);
      wrapper.appendChild(slide);
    });

    // 初始化
    lightboxSwiper = new Swiper('#lightbox-swiper', {
      initialSlide: startIndex,
      slidesPerView: 1,
      spaceBetween: 0,
      pagination: {
        el: '.lightbox-pagination',
        type: 'fraction',
      },
      on: {
        slideChange(swiper) {
          counter.textContent = `${swiper.activeIndex + 1} / ${currentPhotos.length}`;
        },
      },
    });

    // 显示
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    counter.textContent = `${startIndex + 1} / ${currentPhotos.length}`;

    // 阻止 body 滚动
    document.body.style.overflow = 'hidden';
  }

  /** 关闭 Lightbox */
  function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lightboxSwiper) {
      lightboxSwiper.destroy(true, true);
      lightboxSwiper = null;
    }
  }

  /** 销毁面板轮播 */
  function destroyCarousel() {
    if (photoSwiper) {
      photoSwiper.destroy(true, true);
      photoSwiper = null;
    }
  }

  // 绑定关闭按钮（直接绑定，DOM 已就绪）
  function bindLightboxEvents() {
    const closeBtn = document.getElementById('lightbox-close');
    const lightboxEl = document.getElementById('lightbox');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (lightboxEl) {
      lightboxEl.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeLightbox();
      });
    }
  }
  // 立即尝试绑定，如果 DOM 未就绪则等待
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindLightboxEvents);
  } else {
    bindLightboxEvents();
  }

  return {
    setupCarousel,
    destroyCarousel,
    openLightbox,
    closeLightbox,
  };
})();

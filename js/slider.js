/**
 * Banner Home Slider Component - Vanilla JS Touch & Auto-play Slider
 */

const MainSlider = {
  currentIndex: 0,
  interval: null,

  init() {
    const wrapper = document.getElementById('heroSliderWrapper');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const dotsContainer = document.getElementById('sliderDots');

    if (!wrapper) return;

    const slides = wrapper.querySelectorAll('.slide-item');
    if (slides.length === 0) return;

    // Render Dots
    if (dotsContainer) {
      dotsContainer.innerHTML = Array.from(slides).map((_, idx) => `
        <span class="dot-item ${idx === 0 ? 'active' : ''}" onclick="MainSlider.goToSlide(${idx})"></span>
      `).join('');
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prev());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.next());
    }

    this.startAutoPlay();

    wrapper.addEventListener('mouseenter', () => clearInterval(this.interval));
    wrapper.addEventListener('mouseleave', () => this.startAutoPlay());
  },

  goToSlide(index) {
    const wrapper = document.getElementById('heroSliderWrapper');
    const dots = document.querySelectorAll('.dot-item');
    if (!wrapper) return;

    const total = wrapper.querySelectorAll('.slide-item').length;
    if (index < 0) index = total - 1;
    if (index >= total) index = 0;

    this.currentIndex = index;
    wrapper.style.transform = `translateX(-${this.currentIndex * 100}%)`;

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === this.currentIndex);
    });
  },

  next() {
    this.goToSlide(this.currentIndex + 1);
  },

  prev() {
    this.goToSlide(this.currentIndex - 1);
  },

  startAutoPlay() {
    clearInterval(this.interval);
    this.interval = setInterval(() => this.next(), 4000);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  MainSlider.init();
});

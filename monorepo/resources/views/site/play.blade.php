<div id="play" class="container">
  <div class="row justify-content-center">
    <div class="col-12">
      <h2 class="play-title">Trilha play</h2>
    </div>
  </div>

  <div class="play-container" id="youtube-videos">
    <div class="swiffy-slider slider-item-show3 slider-item-reveal slider-nav-dark slider-nav-outside-expand" data-slider-nav-autoplay-interval="3000">
      <ul class="slider-container py-4" id="slider-container">
      </ul>
      <div class="slider-indicators" id="slider-indicators">
      </div>
    </div>
  </div>
</div>

<style>
  #play .play-title {
    text-align: center;
    text-transform: uppercase;
    font-size: 1.875rem;
  }

  #play .play-container {
    margin-top: .75rem;
    width: calc(100vw - ((100vw - 100%) / 2));
    position: relative;
    overflow: visible;
    isolation: isolate;
  }

  #play .swiffy-slider .slider-container {
    padding: 0 1.5rem;
  }

  #play .swiffy-slider .slider-indicators {
    display: flex;
    justify-content: center;
  }

  #play .swiffy-slider .slider-indicators button {
    border-radius: 50%;
    background-color: #FFFFFF;
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 0;
    border: none;
    outline: none;
    opacity: 1;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
  }

  #play .swiffy-slider .slider-indicators button.active {
    width: 1.5625rem;
    background-color: #664EA7;
    border-radius: 9999px;
    border: none;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.6);
  }

  #play .video-card {
    border-radius: 2rem !important;
    overflow: hidden;
    margin-bottom: 2rem;
  }

  #play .video-card iframe {
    height: 32.5rem;
    display: block;
  }

  #play.container {
    max-width: none !important;
    width: 100% !important;
    padding: 0 !important;
    padding-right: 0 !important;
    padding-left: 0 !important;
    margin-right: 0 !important;
    margin-left: 0 !important;
    --bs-gutter-x: 0 !important;
    --bs-gutter-y: 0 !important;
  }

  @media (min-width: 768px) {
    #play .play-title {
      font-size: 2.75rem;
    }

    #play .play-container {
      margin-top: 3.875rem;
    }

    #play .swiffy-slider .slider-container {
      padding: 0;
    }

    #play .video-card iframe {
      height: 43.1875rem;
    }
  }

  @media (min-width: 1280px) {
    #play .play-container {
      width: 100%;
    }

    #play .swiffy-slider .slider-container {
      gap: 3rem;
    }

    #play.container {
      max-width: 1536px !important;
      width: 100% !important;
      --bs-gutter-x: 1.5rem !important;
      --bs-gutter-y: 0 !important;
      padding-right: calc(var(--bs-gutter-x) * 0.5) !important;
      padding-left: calc(var(--bs-gutter-x) * 0.5) !important;
      margin-right: auto !important;
      margin-left: auto !important;
    }
  }
</style>

<script>
  document.addEventListener('DOMContentLoaded', () => {
    const videos = [
      'xnqoMqJSPak',
      '84cjTwwQBa0',
      '79Tr9PHYXmw',
      'ceyR0ppNqUw',
      'wDNXPGrJ7gA',
      'q689lip3HPE',
    ];

    const play = document.getElementById('play');
    const container = play.querySelector('#slider-container');
    const dots = play.querySelector('#slider-indicators');

    const getSlidesPerPage = () => {
      if (window.innerWidth < 768) return 1;
      if (window.innerWidth < 1280) return 3;
      return 3;
    }

    const renderSlides = () => {
      container.innerHTML = '';
      videos.forEach(video => {
        const li = document.createElement('li');
        li.innerHTML = `<div class="video-card">
          <iframe width="100%" src="https://www.youtube.com/embed/${video}?showinfo=0&rel=0&modestbranding=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
        </div>`;
        container.appendChild(li);
      });
    }

const renderDots = () => {
  const slidesPerPage = getSlidesPerPage();
  const totalPages = Math.ceil(videos.length / slidesPerPage);
  const maxDots = 4;
  dots.innerHTML = '';

  for (let i = 0; i < Math.min(totalPages, maxDots); i++) {
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Ir para ' + (i + 1));
    if (i === 0) btn.classList.add('active');
    btn.addEventListener('click', () => {
      goToPage(i, slidesPerPage);
      setActiveDot(i);
    });
    dots.appendChild(btn);
  }
};

    const goToPage = (page, slidesPerPage) => {
      const slider = document.querySelector('.swiffy-slider');
      if (!slider) return;
      const slideWidth = container.querySelector('li')?.offsetWidth || 0;
      slider.scrollLeft = page * slidesPerPage * slideWidth;
    }

    const setActiveDot = (index) => {
      Array.from(dots.children).forEach((btn, i) => {
        btn.classList.toggle('active', i === index);
      });
    }

    const onResize = () => {
      renderDots();
      setActiveDot(0);
    }

    renderSlides();
    renderDots();
    window.addEventListener('resize', onResize);
  });
</script>
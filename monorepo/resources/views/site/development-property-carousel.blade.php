@props(['enterprises' => [], 'title' => 'Imóveis por empreendimento', 'container' => true])

<script>
    window.addEventListener('load', () => {
    const sliderElement = document.getElementById('infiniteSliding');
    const container = sliderElement.querySelector('.slider-container');

    const infiniteScrollToFirstWhenOnLast = () => {
        if (container.lastElementChild == container.querySelector('.slide-visible')) {
        container.scroll({ left: 0, behavior: 'instant' });
        }
    };
    container.appendChild(container.firstElementChild.cloneNode(true));
    sliderElement.querySelector('.slider-indicators').appendChild(
        sliderElement.querySelector('.slider-indicators').lastElementChild.cloneNode(true)
    );
    swiffyslider.onSlideEnd(sliderElement, infiniteScrollToFirstWhenOnLast, 90);

    const btnPrev = document.querySelector('[data-action="prev"]');
    const btnNext = document.querySelector('[data-action="next"]');

    const nativePrev = sliderElement.querySelector('.slider-nav');
    const nativeNext = sliderElement.querySelector('.slider-nav-next');

    const goPrev = () => {
        if (window.swiffyslider && typeof swiffyslider.slidePrev === 'function') {
        swiffyslider.slidePrev(sliderElement);
        } else if (nativePrev) {
        nativePrev.click();
        }
    };

    const goNext = () => {
        if (window.swiffyslider && typeof swiffyslider.slideNext === 'function') {
        swiffyslider.slideNext(sliderElement);
        } else if (nativeNext) {
        nativeNext.click();
        }
    };

    btnPrev.addEventListener('click', goPrev);
    btnNext.addEventListener('click', goNext);
    });

</script>

<div @if($container) class="container" @endif id="development-property">

  <div class="d-flex justify-content-between align-items-center">
        <h3 class="title-property mb-4">{{ $title }}</h3>

        <div class="d-flex justify-content-end gap-4 container-btn-nav">
            <button type="button" data-action="prev" class="btn-nav-round">
                <i class="fa-solid fa-chevron-left fa-sm" ></i>
            </button>
            <button type="button" data-action="next" class="btn-nav-round">
                <i class="fa-solid fa-chevron-right fa-sm"></i>
            </button>
        </div>
  </div>

  <div class="development-carousel">
    <div
      class="swiffy-slider slider-item-show3 slider-nav-autoplay slider-indicators-outside slider-nav-animation slider-nav-autopause slider-item-reveal slider-nav-round slider-item-last-visible slider-item-first-visible"
      id="infiniteSliding"
      data-slider-nav-autoplay-interval="3000"
    >
      <ul class="slider-container pt-4">
        @foreach($enterpriseProperty as $enterprise)
          <li class="pb-4">
            @include('site.development-property.card', ['property' => $enterprise])
          </li>
        @endforeach
      </ul>

        <button type="button" class="slider-nav d-none" aria-label="Anterior"></button>
        <button type="button" class="slider-nav slider-nav-next d-none" aria-label="Próximo"></button>

      <div class="slider-indicators">
        @foreach($enterprises as $enterprise)
          <button class="@if($loop->first) active @endif" aria-label="Go to slide"></button>
        @endforeach
      </div>
    </div>
  </div>
</div>

<style>
.development-carousel {
  position: relative;
  width: calc(100vw - ((100vw - 100%) / 2));
  overflow: visible;
  isolation: isolate;
}

.swiffy-slider .slider-indicators {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.swiffy-slider .slider-indicators button {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background-color: #BEC0CC;
  border: none;
  opacity: 1;
  transition: all 0.3s ease;
}

.btn-nav-round {
  padding: 1rem;
  border-radius: 50%;
  background-color: #664EA7;
  border: 1px solid #664EA7;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.swiffy-slider .slider-indicators button.active {
  width: 25px;
  height: 9px;
  background-color: #664EA7;
  border-radius: 8px;
  transform: scale(1);
}

#infiniteSliding .slider-indicators button:last-child {
  display: none;
}

.swiffy-slider.slider-item-show3 {
  --swiffy-slider-item-count: 3;
}

@media (max-width: 1024px) {
  .swiffy-slider.slider-item-show3 {
    --swiffy-slider-item-count: 2;
  }
}

@media (max-width: 768px) {
  .swiffy-slider.slider-item-show3 {
    --swiffy-slider-item-count: 1;
  }
}

/* @media (min-width: 1280px) {
  .container-btn-nav {
    visibility: visible !important;
    opacity: 1;
  }
}

@media (max-width: 1024px) {
  .container-btn-nav {
    display: none !important;
    visibility: hidden !important;
  }
} */
</style>

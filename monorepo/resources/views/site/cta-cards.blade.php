        <div id="cta" class="container">
          <div class="row justify-content-center">
            <div class="col-12">
              <div class="cta-border">
                <div class="cta-image-container">
                  <div class="cta-carousel">
                    <div class="cta-slide active">
                      <img src="{{ Vite::asset('resources/images/cta-cards/card1.webp') }}"
                        alt="Card 1"
                        class="cta-image">
                      <div class="cta-overlay">
                        <h2 class="cta-title">Venda seu apartamento<span class="d-inline d-md-block"> com a segurança que você precisa.</span></h2>
                        <a href="#" class="btn cta-btn px-5 bg-white rounded-pill fw-medium">Cadastrar imóvel</a>
                      </div>
                    </div>

                    <div class="cta-slide">
                      <img src="{{ Vite::asset('resources/images/cta-cards/card1.webp') }}"
                        alt="Card 2"
                        class="cta-image">
                      <div class="cta-overlay">
                        <h2 class="cta-title">Venda seu apartamento<span class="d-inline d-md-block"> com a segurança que você precisa. 2</span></h2>
                        <a href="#" class="btn cta-btn px-5 bg-white rounded-pill fw-medium">Cadastrar imóvel 2</a>
                      </div>
                    </div>

                    <div class="cta-slide">
                      <img src="{{ Vite::asset('resources/images/cta-cards/card1.webp') }}"
                        alt="Card 3"
                        class="cta-image">
                      <div class="cta-overlay">
                        <h2 class="cta-title">Venda seu apartamento<span class="d-inline d-md-block"> com a segurança que você precisa. 3</span></h2>
                        <a href="#" class="btn cta-btn px-5 bg-white rounded-pill fw-medium">Cadastrar imóvel 3</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="cta-dots">
                <button class="dot is-selected" aria-label="Slide 1"></button>
                <button class="dot" aria-label="Slide 2"></button>
                <button class="dot" aria-label="Slide 3"></button>
              </div>
            </div>
          </div>
        </div>

        <style>
          #cta .cta-border {
            border: .0625rem solid #674EA7;
            border-radius: 2.25rem;
            padding: .5rem;
          }

          #cta .cta-image-container {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            max-width: 94.8125rem;
            height: 28.75rem;
            margin: 0 auto;
            overflow: hidden;
            border-radius: 2.25rem;
            position: relative;

            &::before {
              content: '';
              position: absolute;
              inset: 0;
              background: linear-gradient(to top,
                  rgba(0, 13, 69, 1) 30%,
                  rgba(94, 94, 94, 0) 73%);
              z-index: 10;
              pointer-events: none;
            }
          }

          #cta .cta-carousel {
            position: relative;
            width: 100%;
            height: 100%;
          }

          #cta .cta-slide {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            pointer-events: none;
          }

          #cta .cta-slide.active {
            opacity: 1;
            pointer-events: auto;
          }

          #cta .cta-image {
            width: 100%;
            height: 100%;
            object-position: center;
            object-fit: cover;
            position: relative;
            z-index: 0;
          }

          #cta .cta-overlay {
            position: absolute;
            left: 50%;
            bottom: 1.125rem;
            transform: translateX(-50%);
            z-index: 100;
            width: 100%;
            padding: 0 1.125rem;
          }

          #cta .cta-title {
            font-size: 1.25rem;
            line-height: 1.2;
            font-weight: 500;
          }

          #cta .cta-btn {
            font-size: .9187rem;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-top: 1.375rem;
            color: #434347;

            &:hover {
              color: #434347;
            }
          }

          #cta .cta-dots {
            display: flex;
            justify-content: center;
            gap: .5rem;
            margin-top: 2rem;
          }

          #cta .dot {
            width: 0.5625rem;
            height: .5625rem;
            border-radius: 50%;
            background-color: #BEC0CC;
            cursor: pointer;
            transition: all 0.3s ease;
            padding: 0;
            border: none;
            outline: none;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
          }

          #cta .dot.is-selected {
            width: 1.5625rem;
            background-color: #664EA7;
            border-radius: 9999px;
            border-color: transparent;
            box-shadow: none;
          }

          @media (min-width: 768px) {
            #cta .cta-border {
              padding: 2rem;
            }

            #cta .cta-image-container {
              height: 18.75rem;

              &::before {
                background: linear-gradient(to right,
                    rgba(0, 13, 69, 1) 30%,
                    rgba(94, 94, 94, 0) 73%);
              }
            }

            #cta .cta-overlay {
              left: 4rem;
              bottom: auto;
              top: 50%;
              width: auto;
              transform: translateY(-50%);
              padding: 0;
            }

            #cta .cta-title {
              font-size: 1.5rem;
              line-height: 1.5;
            }

            #cta .cta-btn {
              display: inline-block;
              width: auto;
              margin-top: 2rem;
            }

          }
        </style>

        <script>
          document.addEventListener('DOMContentLoaded', () => {
            const slides = document.querySelectorAll('#cta .cta-slide');
            const dots = document.querySelectorAll('#cta .dot');
            let currentSlide = 0;

             const showSlide = (i) => {
              slides.forEach(slide => slide.classList.remove('active'));
              dots.forEach(dot => dot.classList.remove('is-selected'));

              slides[i].classList.add('active');
              dots[i].classList.add('is-selected');

              currentSlide = i;
            }

            dots.forEach((dot, i) => {
              dot.addEventListener('click', () => {
                showSlide(i);
              });
            });
          });
        </script>
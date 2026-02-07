var data_templates = {
  name: "Funis",
  categories: [
    { id: 1, name: "Header" },
    { id: 2, name: "Article" },
    { id: 3, name: "Photos" },
    { id: 4, name: "Profile" },
    { id: 5, name: "Products, Services" },
    { id: 6, name: "Features" },
    { id: 7, name: "Process" },
    { id: 8, name: "Pricing" },
    { id: 9, name: "Skills" },
    { id: 10, name: "Achievements" },
    { id: 11, name: "Quotes" },
    { id: 12, name: "Partners" },
    { id: 13, name: "As Featured On" },
    { id: 14, name: "Page Not Found" },
    { id: 15, name: "Coming Soon" },
    { id: 16, name: "Help, FAQ" },
    { id: 17, name: "Contact" },
    { id: 18, name: "Footer" },
  ],
  designs: [
    {
      thumbnail: "preview/article-01.png",
      category: "1",
      contentCss: "type-poppins.css",
      contentClass: "type-poppins",
      html: `
        <div class="is-section is-box is-section-100">
          <div class="is-overlay">
          </div>
          <div class="is-boxes">
            <div class="is-box-centered">
              <div class="is-container v2 size-17 leading-12 is-content-960">
                <div class="row">
                  <div class="column full">
                    <p class="text-center uppercase size-14 tracking-400">Hello, This is Company-Name</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    {
      thumbnail: "preview/footer-text-brand-copy-terms.png",
      category: "18",
      contentCss: "type-poppins.css",
      contentClass: "type-poppins",
      html: `
        <div class="is-section is-box type-poppins box-autofit box-space box-space-xxs is-section-10" style="background-color: rgba(52, 58, 63, 1);">
          <div class="is-overlay"></div>
          <div class="is-boxes">
            <div class="is-box-centered is-opacity-95">
              <div class="is-container v2 size-16 leading-13 is-content-1500">
                <div class="row relative">
                  <div class="column">
                    <p class="cm-footer__title" style="color: rgba(255, 255, 255, 1); font-weight: 500; font-size: 18px; font-family: Montserrat, sans-serif;">PIRATARIA É CRIME</p>
                    <p class="cm-footer__description" style="color: rgba(162, 169, 176, 1); line-height: 25px; font-family: Montserrat, sans-serif; font-weight: 300; font-size: 14px;">A venda do [NOME DO SEU PRODUTO] só pode ser realizada através deste site.. Qualquer outro site onde você encontre este programa é uma FALSIFICAÇÃO e vai contra as leis. Evite falsificações e recuse conteúdos ilegais ou pirateados. NÃO adquira programas parecidos. Não nos responsabilizamos por compras realizadas em outros sites.</p>
                  </div>
                  <div class="column text-center">
                    <img src="https://s3.amazonaws.com/clickmax.site.596c24dc-22fb-4ac2-990c-8fd1c1e2b934/b1826e3c-2696-4c99-88d8-c016cef8a9f8/uploads/2ff1b919-e9c3-4497-9e53-fe10232bc922" alt="" data-filename="Logo clara.png" style="width: 23.7069%; height: auto;" class="text-center">

                    <p style="color: rgba(162, 169, 176, 1); font-size: 16px; font-family: Montserrat, sans-serif; font-weight: 300;" class="leading-none">Copyright 2023</p>
                    <p style="color: rgba(162, 169, 176, 1); font-size: 16px; font-family: Montserrat, sans-serif; font-weight: 300;" class="leading-none">Todos os direitos reservados&nbsp;®</p>
                    <p style="color: rgb(247, 247, 247); font-size: 16px; font-family: Montserrat, sans-serif; font-weight: 300;" class="leading-none">Termos de uso · Políticas de privacidade</p>
                  </div>
                </div>
                <div class="row">
                  <div class="column">
                    <div class="spacer height-40"></div>
                  </div>
                </div>
                <div class="row relative">
                  <div class="column full">
                      <p style="font-size: 12px; line-height: 20px; color: rgba(162, 169, 176, 1);" class="text-center">Este site não é afiliado ao Facebook ou a qualquer entidade do Facebook. Depois que você sair do Facebook, a responsabilidade não é deles e sim do nosso site. Fazemos todos os esforços para indicar claramente e mostrar todas as provas do produto e usamos resultados reais. Nós não vendemos o seu e-mail ou qualquer informação para terceiros. Jamais fazemos nenhum tipo de spam. Se você tiver alguma dúvida, sinta-se à vontade para usar o link de contato e falar conosco em horário comercial de Segunda a Sextas das 09h00 ás 18h00. Lemos e respondemos todas as mensagens por ordem de chegada.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    {
      thumbnail: "preview/list-and-image.png",
      category: "2",
      contentCss: "type-poppins.css",
      contentClass: "type-poppins",
      html: `
        <div class="is-section is-box type-poppins box-autofit box-space box-space-xxs is-section-10">
          <div class="is-boxes">
            <div class="is-box-centered is-opacity-95">
              <div class="is-container v2 size-16 leading-13 is-content-1500">
                <div class="cm-list-and-image">
                  <ul class="cm-list-and-image__list" style="list-style: none;">
                    <li style="font-family: Poppins, sans-serif; color: #rgba(162, 169, 176, 1); font-weight: 600; font-size: 18px;padding-bottom: 86px;">Escreva a feature matadora
                    do seu produto</li>
                    <li style="font-family: Poppins, sans-serif; color: #rgba(162, 169, 176, 1); font-weight: 600; font-size: 18px;padding-bottom: 86px;">Escreva a feature matadora
                    do seu produto</li>
                    <li style="font-family: Poppins, sans-serif; color: #rgba(162, 169, 176, 1); font-weight: 600; font-size: 18px;">Escreva a feature matadora
                    do seu produto</li>
                  </ul>
                  <div>
                    <img src="clickmax/modules/funis/images/caps.png" />
                  </div>
                  <ul class="cm-list-and-image__list" style="list-style: none;">
                    <li style="font-family: Poppins, sans-serif; color: #rgba(162, 169, 176, 1); font-weight: 600; font-size: 18px;padding-bottom: 86px;">Escreva a feature matadora
                    do seu produto</li>
                    <li style="font-family: Poppins, sans-serif; color: #rgba(162, 169, 176, 1); font-weight: 600; font-size: 18px;padding-bottom: 86px;">Escreva a feature matadora
                    do seu produto</li>
                    <li style="font-family: Poppins, sans-serif; color: #rgba(162, 169, 176, 1); font-weight: 600; font-size: 18px;">Escreva a feature matadora
                    do seu produto</li>
                  </ul>
                  </div>
                  </div>
                </div>
              </div>
            </div>
          `,
    },
    {
      thumbnail: "preview/section-divisor.png",
      category: "1",
      contentCss: "type-poppins.css",
      contentClass: "type-poppins",
      html: `
        <div class="is-section is-box is-section-auto">
          <div class="is-overlay">
          </div>
          <div class="is-boxes">
            <div class="is-box-centered w-full">
              <div class="is-container v2" style="padding: 0; max-width: 100%;">
                <div class="row">
                  <div class="column full" style="padding: 0">
                    <div class="text-center full">
                      <p class="text-center size-14">Hello, This is Company-Name</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    {
      thumbnail: "preview/counting-animation.png",
      category: "2",
      contentCss: "type-poppins.css",
      contentClass: "type-poppins",
      html: `
      <div class="is-section is-section-100 is-box is-dark-text type-ubuntumono-sourcecodepro box-autofit">
          <div class="is-overlay"></div>
          <div class="is-boxes">
              <div class="is-box-centered">
                  <div class="is-container v2 is-content-1540 size-16 leading-12">
                      <div class="row">
                          <div class="column full text-center">
                              <h2 class="size-96 text-center">Counting Animation</h2>
                              <p class="size-18 uppercase tracking-300">Animation effect</p>
                          </div>
      
                      </div>
                      <div class="row">
                          <div class="column full">
                              <div class="spacer height-140"></div>
                          </div>
      
                      </div>
                      <div class="row">
                          <div class="text-center column third">
      
                              <h2 class="size-76 countdown">1000</h2>
                              <div class="spacer height-20"></div>
                              <h3 class="size-24 uppercase leading-12">Step One</h3>
                              <p>Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
                                  when an unknown printer took a galley of type and scrambled it to make a type specimen book.</p>
                          </div>
                          <div class="text-center column third">
      
                              <h2 class="size-76 countdown">2000</h2>
                              <div class="spacer height-20"></div>
                              <h3 class="size-24 uppercase leading-12">Step Two</h3>
                              <p>Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
                                  when an unknown printer took a galley of type and scrambled it to make a type specimen book.</p>
                          </div>
                          <div class="text-center column third">
      
                              <h2 class="size-76 countdown">3000</h2>
                              <div class="spacer height-20"></div>
                              <h3 class="size-24 uppercase leading-12">Step Three</h3>
                              <p>Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
                                  when an unknown printer took a galley of type and scrambled it to make a type specimen book.</p>
                          </div>
      
                      </div>
                  </div>
              </div>
          </div>
          <script>
              document.addEventListener("DOMContentLoaded", function() {
                  const countdownElements = document.querySelectorAll(".countdown");
                  const duration = 1300;

                  countdownElements.forEach((countElement) => {
                      const finalCount = parseFloat(countElement.textContent);
                      const step = (finalCount - 0) / (duration / 1000);

                      const options = {
                          root: null,
                          rootMargin: "0px",
                          threshold: 0.5,
                      };

                      let startTime = null;
                      let currentCount = 0;
                      let animationId;
                      const updateInterval = 50;

                      const observer = new IntersectionObserver((entries) => {
                          entries.forEach((entry) => {
                              if (entry.isIntersecting) {
                                  if (!startTime) {
                                      startTime = performance.now();
                                      animateCount();
                                  }
                              }
                          });
                      }, options);

                      function animateCount() {
                          const currentTime = performance.now();
                          const elapsedTime = currentTime - startTime;

                          if (elapsedTime < duration) {
                              const elapsedSeconds = elapsedTime / 1000;
                              currentCount = 0 + step * elapsedSeconds;
                              countElement.textContent = Math.round(currentCount);
                              setTimeout(animateCount, updateInterval);
                          } else {
                              countElement.textContent = finalCount;
                          }
                      }

                      observer.observe(countElement);

                      setTimeout(() => {
                          if (animationId) {
                              cancelAnimationFrame(animationId);
                          }
                      }, duration);
                  });
              });
          </script>
      </div>
          `,
    },
  ],
};

template_list.push(data_templates);

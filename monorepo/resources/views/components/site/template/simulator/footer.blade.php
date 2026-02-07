<div class="mt-5 pt-5 pb-4" id="footer">
    <div class="container container-fluid pt-4">
        <footer class="justify-content-between align-items-center pb-4">
            <div class="text-center pb-5 mb-5">
                <h1 class="track-logo fw-bold">
                    <img src="{{ Vite::asset('resources/images/trilha-white.png') }}" alt="Logo" width="140"
                        height="auto">
                </h1>
            </div>
            <div class="row gx-5">
                <div class="col-3">
                    <span class="fw-bold fs-4">Simulador</span>
                    <br>
                    <a href="{{ route('filament.client.auth.login') }}" target="_blank"
                        class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">Descubra o seu
                        potencial de compra</a>
                </div>
                <div class="col-3">
                    <span class="fw-bold fs-4">FAQ</span>
                    <br>
                    <a href="#principais-duvidas"
                        class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">Acesse o painel de
                        dúvidas frequentes</a>
                </div>
                <div class="col-3">
                    <span class="fw-bold fs-4">Sobre a trilha</span>
                    <br>
                    <a href="" class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">Saiba mais
                        sobre o nosso negócio</a>
                </div>
                <div class="col-3">
                    <span class="fw-bold fs-4">Fale com a gente</span>
                    <br>
                    <span class="text-white text-break fs-5">Entre em atendimento com a nossa equipe</span>
                </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mt-4 pt-4">
                <div class="col-md-4 pt-4">
                    <a href="{{ route('site') }}" class="mb-3 mb-md-0 text-decoration-none lh-1 text-white">&copy;
                        Trilha</a>
                    <span class="text-white"> - {{ date('Y') }}.</span>
                </div>

                <div class="col-md-4">
                    <div class="social">
                        <a href="https://open.spotify.com/show/1JUZki7m9KOEgqtlbRu5dl?si=5690ba22c273410a"
                            class="text-dark" target="_blank">
                            <i class="fa-brands fa-spotify mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://www.youtube.com/@trilha.online" class="text-dark" target="_blank">
                            <i class="fa-brands fa-youtube mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://www.facebook.com/trilhapelotas" class="text-dark" target="_blank">
                            <i class="fa-brands fa-facebook mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://api.whatsapp.com/send/?phone=5553991321134&text=" class="text-dark"
                            target="_blank">
                            <i class="fa-brands fa-whatsapp mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://www.instagram.com/trilha.online/" class="text-dark" target="_blank">
                            <i class="fa-brands fa-instagram mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="mailto:contato@trilha.online" class="text-dark">
                            <i class="fa-solid fa-envelope mx-1 text-white text-opacity-75"></i>
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    </div>
</div>
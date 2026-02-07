<x-site.template.app title="Sobre a Trilha" navClass="navbar-dark">
    <section class="bg-trail-dark">
        <div class="px-4 pb-5 pt-5 container">
            <div class="row">
                @include('site.about.info')
            </div>
        </div>
    </section>
    <sectio class="section-operation">
        <div class="container container-fluid">
            <div class="text-center pt-5 pb-4">
                <h2 class="fw-bold">Como funciona a Trilha?</h2>
                <h5>São 3 passos simples:</h5>
            </div>
            <div class="row pt-5">
                <div class="col-12 col-sm-4">
                    <div class="row">
                        <div class="col-1">
                            <h1>1.</h1>
                        </div>
                        <div class="col-11 col-sm-8">
                            <span><strong>Captamos</strong> um imóvel de construtora ou investidor.</span>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-sm-4">
                    <div class="row">
                        <div class="col-1">
                            <h1>2.</h1>
                        </div>
                        <div class="col-11 col-sm-8">
                            <span>Você se muda para o <strong>imóvel</strong> pagando <strong>20% do valor</strong> de entrada em até <strong>24 meses</strong>.</span>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-sm-4 pb-4 align-items-center">
                    <div class="row">
                        <div class="col-1">
                            <h1>3.</h1>
                        </div>
                        <div class="col-11 col-sm-8 text-left">
                            <span>Ao fim do período, você aprova o financiamento e tem apenas esse valor a pagar.</span>

                        </div>
                    </div>
                </div>
                <div class="offset-0 offset-sm-4 col-12 col-sm-4 pt-5">
                    <iframe width="100%"
                            height="650px"
                            src="https://www.youtube.com/embed/u0OxyuK2Iek?si=KYPU9fAeTXnkvmf3"
                            title="YouTube video player"
                            frameborder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowfullscreen>
                    </iframe>
                </div>
                <div class="col-12 text-center pt-5">
                    <h2>Ficou com alguma dúvida?</h2>
                    <h5>Entre em contato com a gente</h5>
                    <div>
                        <x-social-medias>

                        </x-social-medias>
                    </div>
                </div>
            </div>
        </div>
    </sectio>
</x-site.template.app>

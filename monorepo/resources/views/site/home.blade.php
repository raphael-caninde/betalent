<x-site.template.app title="Trilha">
    <section class="simulator">
        <div class="container">
            <div class="row">
                <livewire:installment-simulator-form />
            </div>
        </div>
    </section>


    @if(!empty($properties[0]))
    <section class="available-properties">
        @include('site.available-properties', ['properties' => $properties])
    </section>
    @endif

    <section class="advantages">
        @include('site.advantages')
    </section>

    <section class="play">
        @include('site.play')
    </section>

    @if(!empty($enterprises[0]))
    <section class="development-property">
        @include('site.development-property-carousel', ['enterpriseProperty' => $enterprises])
    </section>
    @endif

    <!-- <section class="how-to-work">
        @include('site.how-it-works')
    </section>

    <section class="comparative-table">
        @include('site.comparative-table')
    </section>

    <section class="qea">
        @include('site.qea')
    </section> -->

    <section class="cta-cards">
        @include('site.cta-cards')
    </section>
</x-site.template.app>
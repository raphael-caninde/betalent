<x-site.template.availabilitie.index title="Trilha">

    <section class="py-2 py-md-5 bg-white" id="availabilitie">
        <div class="container">
            @include('site.availabilitie.search-dropwndo')
        </div>
    </section>

    @if(!empty($enterprises[0]))
        <section class="py-1 py-md-2 bg-white" id="availabilitie">
            <div class="container" style="padding-left: 30px;">
                <h3 class="title-property text-left my-3 pb-3">Catálogo de disponibilidades</h3>
                <div class="wrapper-cards row">
                    @foreach($enterprises as $enterprise)
                        @include('site.availabilitie.card')
                    @endforeach
                </div>
            </div>
        </section>
    @endif
</x-site.template.availabilitie.index>

<style>
.wrapper-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(364px, 2fr));
    gap: 40px;
}

</style>
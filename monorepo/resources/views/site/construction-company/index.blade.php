<x-site.template.app title="Cadastro construtora">
  <div class="px-4 pb-5 my-5 container">
    <div class="text-center pb-4">
      <h1 class="track-logo fw-bold">
        <img src="{{ Vite::asset('resources/images/trilha-white.png') }}" alt="Logo" width="140" height="auto">
      </h1>
    </div>

    <div class="row">
      @include('site.construction-company.info')
      @include('site.construction-company.form')
    </div>
  </div>
</x-site.template.app>
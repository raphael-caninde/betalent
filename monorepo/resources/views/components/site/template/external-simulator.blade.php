<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <x-site.template.simulator.output-simulator-header title="{{ $title ?? null }}" />

    <x-site.navbar :withLinks="false" navClass="{{ $navClass ?? '' }}"/>
    <body>
        {{ $slot }}

        <x-site.template.simulator.footer />
        @section('script')
        @endsection
        @livewireScripts
    </body>
</html>

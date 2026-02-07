<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <x-site.template.simulator.output-simulator-header />
    <body>
        {{ $slot }}

        @section('script')
        @endsection
    </body>
</html>

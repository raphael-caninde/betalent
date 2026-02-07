<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <x-site.template.lp.header title="{{ $title ?? null }}" />
    <body>
        <!-- Google Tag Manager (noscript) -->
        <noscript>
            <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TF9NQ5RD"
                height="0" width="0" style="display:none;visibility:hidden"></iframe>
        </noscript>
        <!-- End Google Tag Manager (noscript) -->

        <x-site.lp.navbar navClass="{{ $navClass ?? '' }}"/>

        {{ $slot }}

        <x-site.template.lp.footer />
        @section('script')
        @endsection
        @livewireScripts
    </body>
</html>

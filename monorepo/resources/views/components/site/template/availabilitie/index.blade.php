<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<x-site.template.header title="{{ $title ?? null }}" />

<body>
    <!-- Google Tag Manager (noscript) -->
    <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TF9NQ5RD" height="0" width="0"
            style="display:none;visibility:hidden"></iframe></noscript>
    <!-- End Google Tag Manager (noscript) -->

    <script type="text/javascript" async
        src="https://d335luupugsy2.cloudfront.net/js/loader-scripts/f55d6c32-ece1-41c0-b9d4-73d1ba6347f3-loader.js"></script>

    <x-site.template.availabilitie.navbar navClass="{{ $navClass ?? '' }}" />

    {{ $slot }}

    <x-site.template.availabilitie.footer />
    @section('script')
    @endsection
    @livewireScripts
</body>

</html>
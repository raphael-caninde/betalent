@props(['url'])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
@if (trim($slot) === 'Aura')
{{--<img src="https://laravel.com/img/notification-logo.png" class="logo" alt="Laravel Logo">--}}
<img src="{{ asset('images/logo/logo-aura-circular.png') }}" class="logo" alt="Aura Logo">
@else
{{ $slot }}
@endif
</a>
</td>
</tr>

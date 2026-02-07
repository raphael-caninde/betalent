<x-mail::message>

Olá <strong>{{$patient->name}}</strong>! Aqui é a Aura.

Passando para avisar que você tem uma sessão

Com o(a) <strong>{{ $user_name }}</strong> no dia:

<strong>{{ $date  }}</strong>, às <strong>{{ $start_time  }}</strong> horas.

<x-mail::button :url="$link_confirmation">
Confirme ou cancele a sessão
</x-mail::button>

Atenciosamente,<br>
{{ config('app.name') }} 💙
</x-mail::message>

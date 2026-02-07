<head>
    <meta charset="utf-8">
    <link rel="icon" href="{{ Vite::asset('resources/images/favicon.png') }}" type="image/x-icon">
    <!-- Required meta tags -->
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <title>{{ $title ?? 'Trilha' }}</title>
    <meta name="description" content="A solução que possibilita a compra de um imóvel usando o valor do aluguel.">


    <!-- Bootstrap CSS -->
    @vite(['resources/css/simulator.css', 'resources/js/app.js'])
    @livewireStyles

    <style>
        .navbar {
            background-color: #26305A;
        }
    </style>
</head>

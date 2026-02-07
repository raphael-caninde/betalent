<nav class="navbar {{ $navClass }} navbar-expand-lg bg-nav-bar pt-sm-3 pb-sm-3">
    <div class="container d-flex align-items-center justify-content-between">
        <div class="navbar-brand me-auto">
            <a href="{{ route('site') }}" class="btn border-0">
                <h1 class="track-logo fw-bold">
                    <x-logo width="140" height="auto" color="#000D45" />
                </h1>
            </a>
        </div>
        @if(!isset($withLinks) || $withLinks)
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent"
            aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
            <img src="{{ Vite::asset('resources/icons/menu.svg') }}" width="24" height="24">
        </button>
        <div class="collapse navbar-collapse flex-grow-1" id="navbarSupportedContent">
            <ul class="navbar-nav mx-auto mb-2 ml-2 mb-lg-0 justify-content-center text-white">
                <li class="nav-item">
                    <a class="nav-link fs-5" href="https://cria.trilha.online/parceiro">Parceiro</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link fs-5" href="#">Imóveis</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link fs-5" href="{{ route('simulator') }}">Simular</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link fs-5" href="https://cria.trilha.online/sobre">Sobre</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link fs-5" href="https://cria.trilha.online/proprietario">Proprietário</a>
                </li>
            </ul>
            <div class="d-flex ms-auto">
                <a href="{{ route('site.broker.login.create') }}" class="btn login-btn px-4 rounded-pill">Login</a>
            </div>
        </div>
        @endif
    </div>
</nav>

<style>
    .login-btn {
        background-color: transparent;
        border: 1px solid #000D45;
        color: #000D45;

        &:hover {
            border: 1px solid #000D45;
        }
    }

    .navbar.bg-nav-bar {
        background-color: rgba(255, 255, 255, 0.7);
        transition: background-color 0.5s ease;
    }

    .navbar.bg-nav-bar.navbar--solid {
        background-color: rgba(255, 255, 255, 1);
    }
</style>

<script>
    document.addEventListener('DOMContentLoaded', () => {
        const navbars = document.querySelectorAll('.navbar.bg-nav-bar');

        const toggleNavbarOpacity = () => {
            const shouldBeSolid = window.scrollY > 10;
            navbars.forEach(navbar => {
                navbar.classList.toggle('navbar--solid', shouldBeSolid);
            });
        };

        toggleNavbarOpacity();
        window.addEventListener('scroll', toggleNavbarOpacity, {
            passive: true
        });
    });
</script>

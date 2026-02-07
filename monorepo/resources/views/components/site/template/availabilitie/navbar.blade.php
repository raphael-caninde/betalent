<nav class="navbar {{ $navClass }}navbar-expand-lg bg-nav-bar pt-sm-3 pb-sm-3 style-navbar">
    <div class="container">
        <div class="navbar-brand">
            <a href="{{ route('site') }}" class="btn border-0">
                <h1 class="track-logo fw-bold">
                    <svg width="140" height="auto" viewBox="0 0 208 43" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12.7113 7.06429H0V0H33.6941V7.06429H20.9828V43H12.7113V7.06429Z" fill="#26305A" />
                        <path
                            d="M72.0096 28.7486V43H63.7381V30.6529L60.0889 26.5371H46.8302V43H38.5587V0H65.2586L71.7663 6.63429V19.6571L67.6305 23.8957L72.0096 28.7486ZM46.8302 19.6571H61.4878L63.6164 17.5071V9.15286L61.4878 7.00286H46.8302V19.6571Z"
                            fill="#26305A" />
                        <path d="M79.9042 0H88.1757V43H79.9042V0Z" fill="#26305A" />
                        <path d="M96.4087 0H104.68V35.9357H125.967V43H96.4087V0Z" fill="#26305A" />
                        <path d="M130.501 0H138.772V17.9986H156.775V0H165.047V43H156.775V25.1243H138.772V43H130.501V0Z"
                            fill="#26305A" />
                        <path
                            d="M184.889 0H192.43L208 43H199.607L196.14 33.4786H181.179L177.712 43H169.319L184.889 0ZM194.316 26.5986L188.659 10.2586H188.538L183.064 26.5986H194.316Z"
                            fill="#26305A" />
                    </svg>
                </h1>
            </a>

        </div>
        @if(!isset($withLinks) || $withLinks)
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent"
                aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                @if($navClass == 'navbar-light')
                    <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 448 512">
                        <style>
                            svg {
                                fill: #f7f7f7
                            }
                        </style>
                        <path
                            d="M0 96C0 78.3 14.3 64 32 64H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32H416c17.7 0 32 14.3 32 32z" />
                    </svg>
                @else
                    <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 448 512">
                        <style>
                            svg {
                                fill: #f7f7f7
                            }
                        </style>
                        <path
                            d="M0 96C0 78.3 14.3 64 32 64H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32H416c17.7 0 32 14.3 32 32z" />
                    </svg>
                @endif
            </button>
            <div class="collapse navbar-collapse justify-content-end" id="navbarSupportedContent">
                <ul class="navbar-nav mb-2 ml-2 mb-lg-0 justify-content-end text-white">
                    <li class="nav-item">
                        <a class="nav-link fs-5" href="{{ route('simulator') }}"> <strong
                                style="color: #26305A;">Simulador</strong> </a>
                    </li>
                </ul>
            </div>
        @endif
    </div>
</nav>

<style>
    .style-navbar {
        background-color: #ffffff;
        border-bottom: 1px solid #5D5D5D80;
        min-height: 150px;
        padding-bottom: 20px;
    }
</style>
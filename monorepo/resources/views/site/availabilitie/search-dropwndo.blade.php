<form id="search-form" method="GET" action="{{ route('availabilities') }}">
    <div class="input-container search-box">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" class="bi bi-search search-icon"
            viewBox="0 0 16 16">
            <path
                d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001a1 1 0 0 0-.02 1.416l3.85 3.85a1 1 0 0 0 1.415-1.415l-3.85-3.85a1 1 0 0 0-1.416-.02zm-5.648.61a5.5 5.5 0 1 1 7.778-7.778 5.5 5.5 0 0 1-7.778 7.778z" />
        </svg>
        <input type="text" name="search" id="search-input" placeholder="Buscar um empreendimento"
            value="{{ request('search') }}">
    </div>
    <div class="select-wrapper input-container city-select-box">
        <select class="" name="city" id="city-select">
            <option value="">Todas as cidades</option>
            @foreach($cities as $city)
            <option value="{{ $city->description }}" {{ request('city') == $city->description ? 'selected' : '' }}>
                {{ $city->description }}
            </option>
            @endforeach
        </select>
    </div>
</form>


<style>
    #search-form {
        display: flex;
        gap: 10px;
        align-items: center;
    }

    @media (max-width: 580px) {
        #search-form {
            flex-direction: column;
            align-items: stretch;
        }
    }

    .input-container {
        display: flex;
        align-items: center;
        border: 1px solid #EBEBEB;
        border-radius: 20px;
        width: 300px;
        height: 50px;
        background-color: white;
    }

    .search-box {
        width: 100%;
        background-color: white;
        max-width: 450px;
        padding: 10px 15px 10px 15px;
    }

    .city-select-box {
        width: 270px;
        background-color: #f1f1f1;
    }

    #search-input {
        border: none;
        outline: none;
        margin-left: 8px;
        font-size: 16px;
        width: 100%;
        color: #5D5D5D
    }

    #city-select {
        border: none;
        outline: none;
        background: transparent;
        font-size: 16px;
        color: #3A3A3A;
        width: 100%;
    }

    .search-icon {
        fill: #535353
    }

    .select-wrapper {
        position: relative;
        display: inline-block;
        padding: 0px 15px 0px 15px;
    }

    .select-wrapper select {
        width: 100%;
        cursor: pointer;
        padding: 10px 0px 10px 0px;
        border-radius: 30px;
        border: none;
        background-color: #f5f5f5;
    }
</style>

<script>
    document.addEventListener("DOMContentLoaded", function() {
        const searchInput = document.getElementById("search-input");
        const citySelect = document.getElementById("city-select");
        const form = document.getElementById("search-form");

        let typingTimer;
        searchInput.addEventListener("input", function() {
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                form.submit();
            }, 500);
        });
        citySelect.addEventListener("change", function() {
            form.submit();
        });
    });
</script>
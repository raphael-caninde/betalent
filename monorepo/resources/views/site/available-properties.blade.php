@props([
'properties' => []
])

<div class="container" id="imoveis">
    <h3 class="title-property">Imóveis disponíveis</h3>


    <div class="row g-4 card-property">
        @foreach($properties as $property)
        <div class="col-12 col-sm-6 col-lg-4">
            @include('site.property.card')
        </div>
        @endforeach
    </div>

    <hr class="section-divider">
</div>


<style>
    .card-button {
        padding-bottom: 2.5rem;
    }

    .section-divider {
        border: none;
        border: 1px solid #d9d9d9;
        margin: 0;
    }

    .filters-bar {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        justify-content: space-between;
    }

    .search-wrapper {
        position: relative;
        width: 100%;
    }

    .search-input {
        background: #f3f3f3;
        border: none;
        border-radius: 50px;
        padding: 1rem 1rem 1rem 1rem;
        font-size: 0.95rem;
        color: #000;
        width: 100%;
    }

    .search-input::placeholder {
        color: #777;
    }

    .search-icon {
        position: absolute;
        top: 50%;
        left: 16px;
        transform: translateY(-50%);
        color: #777;
    }

    .btn-filters {
        background-color: #f3f3f3;
        border: none;
        border-radius: 50px;
        color: #000;
        padding: 1rem;
        width: 100%;
    }

    .card-property {
        margin-bottom: 2.5rem;
    }

    .container-selects {
        width: 100%;
    }

    .form-select {
        background-color: #F3F3F3;
        border: none;
        border-radius: 50px;
        padding: 1rem 2rem;
        font-size: 1rem;
        width: 100%;
        transition: all 0.2s ease-out;

        &:focus {
            background-color: #FFFFFF !important;
        }
    }


    @media (min-width: 768px) {
        .card-button {
            padding-bottom: 3.125rem;
        }

        .card-property {
            margin-bottom: 4rem;
        }

        .filters-bar {
            flex-direction: row;
        }

        .form-select {
            width: fit-content;
        }

        .btn-filters {
            width: fit-content;
        }

        .container-selects {
            width: fit-content;
        }

        .search-wrapper {
            width: fit-content;
        }
    }
</style>
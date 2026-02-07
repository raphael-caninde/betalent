<x-site.template.availabilitie.index title="Trilha">
    <div class="border-line bg-white">
        <div class="container border-0 bg-white" style="padding: 60px 16px 60px 16px">
            <div class="card border-0">
                <div class="row mt-3 header-container" style="gap: 20px;">
                    <div class="col-md-1 info-item pl-2">
                        <button class="btn-back" onclick="history.back()">
                            <i class="fas fa-arrow-left"></i>
                        </button>
                    </div>
                    <div class="col-md-3 info-item header-items">
                        <p class="info-label">Empreendimento</p>
                        <strong class="info-value">{{ $enterprise['name'] ?? 'N/A' }}</strong>
                    </div>
                    <div class="col-md-3 info-item header-items">
                        <p class="info-label">Construtora</p>
                        <strong class="info-value">
                            {{$enterprise['constructionCompany']['name'] ?? 'N/A' }}</strong>
                    </div>
                    <div class="col-md-2 info-item header-items">
                        <p class="info-label">Cidade</p>
                        <strong class="info-value">{{$enterprise['address']['city']['description']}}</strong>
                    </div>
                </div>
            </div>
        </div>
        @if($enterprise->hasMedia('image'))
            <div class="enterprise-cover-banner">
                <img src="{{ $enterprise->getFirstMediaUrl('image') }}" alt="Capa do empreendimento" class="enterprise-cover-img">
            </div>
        @endif
        <div class="bg-white download-container">
            @if($enterprise->hasMedia('default'))
                <a href="{{ $enterprise->getFirstMediaUrl('default', 'presentation') }}" class="btn btn-download"
                    download="Apresentação do empreendimento.pdf" target="_blank">
                    <i class="fas fa-file-download"></i>
                    Baixar apresentação<br>do empreendimento
                </a>
            @endif
        </div>
    </div>
    <div class="bg-white">
        <div class="container p-2 border-0">
            <div style="display: flex; margin-top: 80px; padding-left: 38px;">
                <h5 class="title-property my-3 pb-3">Unidades disponíveis</h5>
            </div>
            <div class="wrapper-table border-0">
                <div>
                    <table class="table" style="border-spacing: 0 20px; margin: 0px;">
                        <tbody>
                            @foreach($properties as $property)
                                <tr class="bg-white">
                                    <td class="property-td">
                                        <div class="d-flex" onclick="toggleDetails(this)">
                                            <div class="text-start ps-4 pe-4 pt-4 pb-4">
                                                <div class="property-info">
                                                    <i class="fas fa-eye" data-toggle="collapse"
                                                        data-target="#details-{{$loop->index}}"></i>
                                                    <strong>{{$property['name']}}</strong> |
                                                    R${{ number_format((float) $property['value'], 2, ',', '.') }}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <!-- Detalhes adicionais escondidos inicialmente -->
                                <tr id="details-{{$loop->index}}" class="collapse">
                                    <td class="property-details-td" style="background-color: #F5F5F5; border-radius: 70px; padding: 24px 54px">
                                        <table class="table-secondary text-start">
                                            <thead>
                                                <tr class="text-start" style="border-bottom: 1px solid #00000033;">
                                                    <th class="col-1 text-start">P. Solar</th>
                                                    <th class="col-1">Área Priv.</th>
                                                    <th class="col-1">Dormitórios</th>
                                                    <th class="col-1">Suítes</th>
                                                    <th class="col-1">{{($property['parking_number'] ?? 0) > 1 ? ' Vagas' : ' Vaga'}}</th>
                                                    <th class="col-1">Andar</th>
                                                    <th class="col-1">Churrasqueira</th>
                                                    <th class="col-1">Sacada</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td class="text-start">{{$property['solar_position'] ?? 'N/A'}}</td>
                                                    <td>{{$property['square_meter'] ?? 'N/A'}}</td>
                                                    <td>{{$property['bedroom_number'] ?? 'N/A'}}</td>
                                                    <td>{{$property['suites_number'] ?? 'N/A'}}</td>
                                                    <td>{{$property['parking_number'] ?? 'N/A' }}</td>
                                                    <td>{{$property['floor'] ?? 'N/A'}}</td>
                                                    <td>{{ $property['grill'] ?? 'N/A' }}</td>
                                                    <td>{{ $property['balcony'] ?? 'N/A' }}</td>
                                                </tr>
                                                <tr>
                                                    <td colspan="100%">
                                                        @if(!empty($property['photo_url']))
                                                            <a href="{{ $property['photo_url'] }}" class="btn btn-photos" target="_blank" rel="noopener noreferrer">
                                                                Ver fotos
                                                            </a>
                                                        @endif
                                                        @if(!empty($property['companyPhone']))
                                                            <div class="wrapper-contact">
                                                                <span class="btn-contact">
                                                                    Contato do captador:
                                                                    @if(!empty($property['companyName']))
                                                                        {{ $property['companyName'] }} - 
                                                                    @endif
                                                                    {{ $property['companyPhone'] }}
                                                                </span>
                                                            </div>
                                                        @endif
                                                        <a href="{{ route('simulator') }}" class="btn btn-simulador">
                                                            Ir para o simulador
                                                        </a>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>

                                        <div class="property-info-row-mobile">
                                            <div class="property-info-item">
                                                <span class="property-label">Posição Solar</span>
                                                <span class="property-value">{{$property['solar_position'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Área Privativa</span>
                                                <span class="property-value">{{$property['square_meter'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Dormitórios</span>
                                                <span class="property-value">{{$property['bedroom_number'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Suítes</span>
                                                <span class="property-value">{{$property['suites_number'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">{{($property['parking_number'] ?? 0) > 1 ? ' Vagas' : ' Vaga'}}</span>
                                                <span class="property-value">{{$property['parking_number'] ?? 'N/A' }}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Andar</span>
                                                <span class="property-value">{{$property['floor'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Churrasqueira</span>
                                                <span class="property-value">{{ $property['grill'] ?? 'N/A' }}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Sacada</span>
                                                <span class="property-value">{{ $property['balcony'] ?? 'N/A' }}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Valor Pago <br> durante a Trilha</span>
                                                <span class="property-value">R${{ $property['amountReceivedBalance'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Nº de Parcelas</span>
                                                <span class="property-value">{{ $instalments ?? 'N/A' }}x</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Renda Necessária</span>
                                                <span class="property-value">R${{ $property['incomeRequired'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item">
                                                <span class="property-label">Valor da Parcela</span>
                                                <span class="property-value">R${{$property['averageMonthlyValue'] ?? 'N/A'}}</span>
                                            </div>
                                            <div class="property-info-item" style="border-bottom: 0px;">
                                                <span class="property-label">Contato do captador</span>
                                                <span class="property-value">
                                                    @if(!empty($property['companyName']))
                                                        {{ $property['companyName'] }} - 
                                                    @endif
                                                    {{ $property['companyPhone'] ?? 'N/A' }}
                                                </span>
                                            </div>
                                            @if(!empty($property['photo_url']))
                                                <a href="{{ $property['photo_url'] }}" class="btn btn-photos" target="_blank" rel="noopener noreferrer">
                                                    Ver fotos
                                                </a>
                                            @endif
                                            <a href="{{ route('simulator') }}" class="btn btn-simulador">
                                                Ir para o simulador
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</x-site.template.availabilitie.index>

<script>
    function toggleDetails(icon) {
        const nextRow = icon.closest('tr').nextElementSibling;

        if (nextRow.style.display === "none" || nextRow.style.display === "") {
            nextRow.style.display = "table-row";
        } else {
            nextRow.style.display = "none";
        }
    }
</script>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400&display=swap');
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600&display=swap');

    .wrapper-table {
        display: flex;
        margin-bottom: 100px;
        padding-left: 48px;
        padding-right: 48px;
    }
  
    .enterprise-cover-banner {
        width: 100%;
        overflow: hidden;
        background: #eee;
    }

    .enterprise-cover-img {
        width: 100%;
        max-width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .wrapper-contact {
        display: flex;
        height: 34px;
        margin-top: 12px;
    }

    .btn-contact {
        position: absolute;
        left: 44px;
        display: inline-block;
        padding: 8px 16px;
        text-align: center;
        text-decoration: none;
    }

    .btn-simulador {
        position: absolute;
        right: 55px;
        bottom: -18px;
        display: inline-block;
        padding: 8px 16px;
        background-color: #e66d75;
        color: white;
        font-size: 14px;
        font-weight: bold;
        border: none;
        border-radius: 20px;
        text-align: center;
        text-decoration: none;
        transition: background-color 0.3s;
    }

    .btn-simulador:hover {
        background-color: #e66d75;
    }

    .btn-photos {
        position: absolute;
        right: 233px;
        bottom: -18px;
        display: inline-block;
        padding: 8px 16px;
        background-color: #e66d75;
        color: white;
        font-size: 14px;
        font-weight: bold;
        border: none;
        border-radius: 20px;
        text-align: center;
        text-decoration: none;
        transition: background-color 0.3s;
    }

    .btn-photos:hover {
        background-color: #e66d75;
    }

    .title-property {
        color: #5D5D5D;
        font-family: 'Montserrat', sans-serif;
    }


    .property-info {
        color: #474646;
        font-family: 'Poppins', sans-serif;
    }

    .btn-download {
        padding: 20px 160px 20px 40px;
        background-color: #e66d75;
        color: white;
        font-size: 15px;
        font-weight: normal;
        border: none;
        border-radius: 50px 0 0 50px;
        text-align: center;
        text-decoration: none;
        transition: background-color 0.3s;
        position: relative;
        padding-left: 80px;
        line-height: 1.4;
        cursor: pointer;

        position: absolute;
        right: 0px;
        top: 50;
        z-index: 10;
    }

    .border-line {
        position: relative;
        border-bottom: 1px solid #5D5D5D4D
    }



    .download-container {
        position: relative;
        display: flex;
        justify-content: flex-end;
        align-items: center;
    }

    .btn-download i {
        position: absolute;
        left: 25px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 25px;

    }

    .btn-download:hover {
        background-color: #d15c65;
    }

    .table-secondary {
        width: 100%;
        border-collapse: collapse;
        font-family: Arial, sans-serif;
        border-radius: 50px;
        overflow: hidden;
        margin: 0 auto;
    }

    .table-secondary th,
    .table-secondary td {
        padding: 10px;
        text-align: center;
        font-size: 17px;
        color: #333;
    }


    .btn-simulador:hover {
        background-color: #e05a5a;
    }

    .text-end {
        text-align: right;
    }

    table-secondary tr:last-child td {
        border: none;
        line-height: 4;
    }

    .bg-body {
        background-color: #f8f9fa;
    }

    .th {
        color: #474646;
        font-family: 'Poppins', sans-serif;
        font-weight: 400;
        font-size: 30px;
        line-height: 45px;
        letter-spacing: 1%;
    }

    .align-middle {
        vertical-align: middle;
    }

    .info-item {
        padding: 5px 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .info-label {
        font-size: 18px;
        color: #5D5D5D;
        margin: 0;
    }

    .info-value {
        font-size: 25px;
        font-weight: bold;
        margin: 0;
    }

    .fa-eye {
        color: #C5C1C1;
    }


    .table {
        table-layout: fixed;
        border-collapse: separate;
        border-spacing: 0 12px;
        margin: 20px 0;
    }


    .table th {
        color: #474646;
        font-family: 'Poppins', sans-serif;
        font-weight: 400;
        font-size: 18px;
        line-height: 45px;
        letter-spacing: 1%;
    }

    .property-td {
        background-color: #ffffff;
        text-align: center;
        padding: 15px;
        font-size: 18px;
        color: #474646;
        border-radius: 50px;
        border: 1px solid #C5C1C1;
    }

    .property-details-td {
        text-align: center;
        padding: 10px 0;
        font-size: 14px;
        color: #474646;
        border-radius: 30px;
        position: relative;
    }

    .spacing {
        padding: 10px 20px;
        margin: 20px 0;
    }

    .btn-simulator {
        position: absolute;
        right: 0;
        top: 50;
    }

    .btn-back {
        margin: 0;
        margin-left: 12px;
        border: 2px solid #E26872;
        background-color: #E26872;
        color: white;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        cursor: pointer;
    }

    .d-flex {
        cursor: pointer;
        transition: background-color 0.3s ease;
        border-radius: 50px;
    }

    .d-flex:hover {
        background-color: rgba(0, 0, 0, 0.1);
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
    }

    .property-info-row-mobile {
        display: none;
    }

@media (max-width: 996px) {
    .table-secondary {
        display: none;
        width: 100%;
        border-collapse: collapse;
        font-family: Arial, sans-serif;
        border-radius: 50px;
        overflow: hidden;
        margin: 0 auto;
    }

    .table-secondary th,
    .table-secondary td {
        padding: 10px;
        text-align: center;
        font-size: 17px;
        color: #333;
    }

    table-secondary tr:last-child td {
        border: none;
        line-height: 4;
    }


    .property-info-row-mobile {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .property-info-item {
        display: flex;
        padding-bottom: 8px;
        width: 100%;
        justify-content: space-between;
        justify-items: center;
        border-bottom: 1px solid #00000033;
    }
    .property-value {
        display: flex;
        /* justify-items: center; */
        align-items: center;
    }

    .property-label{
        text-align: initial;
    }

}
    .property-td .d-flex {
        background-color: transparent;
        box-shadow: none;
    }

@media (max-width: 590px) {
        .btn-download {
        /* display: inline-block; */
        padding: 20px 40px 20px 40px;
        background-color: #e66d75;
        color: white;
        font-size: 15px;
        font-weight: normal;
        border: none;
        border-radius: 50px 0 0 50px;
        text-align: center;
        text-decoration: none;
        transition: background-color 0.3s;
        position: relative;
        padding-left: 80px;
        line-height: 1.4;
        cursor: pointer;

        position: absolute;
        right: 0px;
        top: 50;
        z-index: 10;
    }

    .wrapper-table {
        display: flex;
        margin-bottom: 100px;
        padding-left: 0px;
        padding-right: 0px;
    }

    .header-items {
        padding-left: 12px;
    }
}

</style>
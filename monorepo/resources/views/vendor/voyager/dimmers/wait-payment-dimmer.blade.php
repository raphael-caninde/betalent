<div class="panel widget center bgimage" style="margin-bottom:0;overflow:hidden;background-image:url('{{ $image }}');">
    <div class="dimmer"></div>
    <div class="panel-content text-left">
        @if (isset($icon))<i class='{{ $icon }}'></i>@endif
        <h4>{!! $title !!}</h4>
            <p>Boletos:</p>
            @forelse($tickets as $ticket)
                <p>
                    <a class="btn btn-success" href="{!! $ticket->payment_url !!}">Visualizar Boleto</a> Vencimento:{!! now()->parse($ticket->due_date)->format('d/m/Y') !!}
                </p>
            @empty
                <p>Nenhum boleto aguardando pagamento!</p>
            @endforelse
    </div>
</div>

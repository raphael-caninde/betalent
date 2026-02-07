<body>
    <div id="app">
        <!-- ... código existente ... -->
        
        <prontuario-notifications></prontuario-notifications>
        
        <!-- ... código existente ... -->
    </div>
    
    <!-- Passar o ID do usuário para o JavaScript -->
    <script>
        window.userId = {{ Auth::id() }};
    </script>
    
    @vite(['resources/js/app.js'])
</body> 
# Widgets

Blocos de interface que surgem a partir da composição de ``entities`` e ``features``

Esses blocos são autosuficientes, e por isso é comum não haver lógica de negócio nessa camada, mantendo-a em ``features``

Existem algumas exceções que permitem que existam lógicas de negócio nessa camada:

- Widget rico em interatividade (tabelas de dados interativas, com filtros e etc)
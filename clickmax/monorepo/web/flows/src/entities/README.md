# Entidades

Conceitos do mundo real que juntos formam a essência do projeto.

Cada ``slice`` nesta camada contém elementos estáticos da interface do usuário, armazenamentos de dados e operações CRUD.

O que está aqui pode ser usado em qualquer ``feature`` (inclusive feature de outras entidades), mas deve conter apenas regras de negócio específicas da entidade

# Elementos estáticos

Elementos estáticos são elementos específicos de uma entidade, que não possui nenhuma regra de negócio diretamente atrelada.

Por exemplo: 

- Temos que criar um componente que é um card e que exiba as informações de um curso.

- Esse componente recebe via props todos os dados que devem ser exibidos. Repare que ele não é o responsável por buscar esses dados, alguem busca de fora e passa para dentro. 

Nesse caso, nossa entidade ``course`` terá um elemento estático ``CourseCard``

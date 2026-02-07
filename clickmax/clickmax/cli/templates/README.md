# Clickmax

Este **monorepo** contém todos os serviços, materiais de suporte e documentação técnica do projeto ClickMax. 

Para informações sobre desenvolvimento, veja [`CONTRIBUTING.md`](https://github.com/Bilhon-Technologies/clickmax/blob/dev/CONTRIBUTING.md).

## Services

Os seguintes pacotes acomodam serviços individuais:

<table>
<thead>
<th>

**Path**

</th>
<th>

**Package**

</th>
<th>

**Description**

</th>
</thead>
<tbody>
<% for (const pkg of services) { %>
<tr>
<td valign="top">

**`<%= pkg.path %>`**

</td>
<td>

**`<%= pkg.name %>`**

</td>
<td><%= pkg.description %></td>
</tr>
<% } %>
</tbody>
</table>

## Libraries

Os seguintes pacotes acomodam bibliotecas:

<table>
<thead>
<th>

**Path**

</th>
<th>

**Service**

</th>
<th>

**Description**

</th>
</thead>
<tbody>
<% for (const pkg of packages) { %>
<tr>
<td valign="top">

**`<%= pkg.path %>`**

</td>
<td>

**`<%= pkg.name %>`**

</td>
<td><%= pkg.description %></td>
</tr>
<% } %>
</tbody>
</table>


## Libraries

As seguintes variáveis de ambiente são usadas:

<table>
<thead>
<th>

**Variable**

</th>
<th>

**Files**

</th>
</thead>
<tbody>
<% for (const [key, files] of Object.entries(env)) { %>
<tr>
<td valign="top">

**`<%= key %>`**

</td>
<td>
<% for (const file of files) { %>
**`<%= file %>`**
<% } %>
</td>
</tr>
<% } %>
</tbody>
</table>



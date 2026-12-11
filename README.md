# Pedro Dantas — Portfólio interativo

Análise de Dados · BI · Automação (ETL) — São Paulo, SP

**Site:** https://phdantass.github.io

![Prévia do portfólio](assets/preview.jpg)

## O que é

Portfólio e plataforma de visualização de dados feitos com HTML, CSS e JavaScript puros (ES Modules), **sem etapa de build**. Conta a transição de Contratos para Dados e reúne cases de BI, automação e desenvolvimento.

## Destaques

- **Hero 3D** (Three.js): malha neural que reage ao mouse e acelera ao passar o cursor nos botões principais.
- **Trajetória Contratos → Dados** com métricas animadas e linha do tempo.
- **4 cases anonimizados** com painel lateral (contexto, arquitetura, decisões de engenharia e resultados).
- **Live BI Sandbox** (Chart.js): filtros por trimestre e departamento, KPIs recalculados na hora e exportação de relatório em `.csv` (UTF-8 com BOM). Os dados são fictícios.
- **Constelação 3D da stack**: nós clicáveis (Raycaster) com foco de câmera, conexões destacadas e painel técnico.
- **Repositórios do GitHub em tempo real** (API pública), com cache de sessão e fallback offline.
- **Terminal / Command Palette** (`Ctrl + K`): `help`, `whoami`, `stack`, `projects`, `open`, `run etl`, `3d-mode`, `clear`.
- **PT-BR / EN** com troca instantânea, salva no navegador.
- **Exportar PDF**: o botão do cabeçalho abre a impressão com um layout de currículo limpo.

## Stack

| Área | Tecnologias |
| --- | --- |
| Interface | HTML5, CSS3, JavaScript (ES6+), Tailwind CSS (CDN) |
| Dados & BI | Chart.js, Python (pandas, openpyxl, win32com) nos cases |
| 3D | Three.js 0.160 + OrbitControls (ImportMap) |
| Publicação | GitHub Pages (site estático) |

## Estrutura

```text
index.html        estrutura, SEO e Open Graph
css/styles.css    tema dark, tilt 3D dos cards, drawer, terminal e impressão
js/data.js        textos PT/EN, cases, datasets do sandbox e grafo 3D
js/scene3d.js     motor Three.js (hero + constelação, pause fora da tela, dispose)
js/app.js         i18n, sandbox, terminal, GitHub API, drawer e demais interações
assets/           imagem de prévia usada no README e nos links compartilhados
```

## Rodar localmente

Dentro da pasta do projeto:

```bash
python -m http.server 8000
```

Abra http://localhost:8000. O projeto usa ES Modules, então precisa de um servidor HTTP (abrir o `index.html` com duplo clique não funciona).

## Publicar no GitHub Pages

1. Crie um repositório público chamado `phdantass.github.io`.
2. Envie os arquivos na raiz do repositório (o `index.html` precisa ficar na raiz).
3. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
4. Aguarde cerca de 1 a 2 minutos e acesse https://phdantass.github.io.

## Observações

- Os cases são anonimizados: não citam empresas nem clientes reais.
- Os dados do Live BI Sandbox são sintéticos e servem apenas para demonstração.
- As bibliotecas (Tailwind, Chart.js, Three.js e fontes) vêm de CDN, então é necessário ter internet para ver o site completo.

## Contato

GitHub: [@phdantass](https://github.com/phdantass)

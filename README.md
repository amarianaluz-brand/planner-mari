# Planner Mari

Planner digital com letra manuscrita, marca-texto e reflexões de início de ano. Site estático, sem instalação e sem cadastro.

- `js/paginas.js`: conteúdo das páginas (perguntas, blocos, calendários)
- `js/app.js`: navegação, salvamento, marca-texto, ajustes
- `js/drive.js` e `apps-script/Codigo.gs`: salvamento opcional no Google Drive (cada pessoa publica o seu script; a chave fica fora do código)
- `js/arte.js`: paletas dos meses, arte do miolo (feita por código) e lista de capas
- `img/`: capas, ilustrações geradas por IA (Gemini)
- `css/estilo.css`: visual

O que a pessoa escreve fica só no navegador dela (localStorage), a não ser que ela ligue o próprio Google Drive. O backup em JSON fica em Ajustes.

Para ver no computador: `python -m http.server 8127` nesta pasta e abrir `http://localhost:8127`.

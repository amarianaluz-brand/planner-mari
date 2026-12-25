# Planner Mari

Planner digital com letra manuscrita, marca-texto e reflexões de início de ano. Site estático, sem instalação e sem cadastro.

- `js/paginas.js`: conteúdo das páginas (perguntas, blocos, calendários)
- `js/app.js`: navegação, salvamento, marca-texto, ajustes
- `js/entrada.js` e `js/drive.js`: entrada com o Google e salvamento no Drive da própria pessoa (escopo `drive.file`, sem servidor)
- `js/arte.js`: paletas dos meses, arte do miolo (feita por código) e lista de capas
- `img/`: capas, ilustrações geradas por IA (Gemini)
- `css/estilo.css`: visual

O que a pessoa escreve fica só no navegador dela (localStorage), a não ser que ela entre com o Google; nesse caso, vai também para o Drive dela. O backup em JSON fica em Ajustes.

Para ver no computador: `python -m http.server 8127` nesta pasta e abrir `http://localhost:8127`.

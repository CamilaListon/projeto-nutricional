# NutriReceita

O NutriReceita é uma aplicação web para organizar receitas e entender melhor sua composição nutricional. O usuário monta uma receita com ingredientes e quantidades, consulta informações de alimentos e acompanha estimativas de calorias, proteínas e gorduras para a receita inteira e por porção.

O projeto reúne uma interface web, uma API e um banco de dados. As informações nutricionais são consultadas na base local baseada na TACO e complementadas pelo Open Food Facts. Os valores são referências informativas e não substituem orientação profissional.

## Documentação

- [Backend](backend/README.md): arquitetura da API, autenticação, banco de dados, endpoints e configuração.
- [Frontend](frontend/README.md): páginas, fluxos da interface, integração com a API e comandos.


## Tecnologias

- **Frontend:** React, TypeScript, Vite e Tailwind CSS.
- **Backend:** Node.js, Express e TypeScript.
- **Banco de dados:** PostgreSQL.
- **Autenticação:** JWT e bcrypt.
- **Fontes nutricionais:** dados locais baseados na TACO e [Open Food Facts](https://world.openfoodfacts.org/).

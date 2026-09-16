import { initializeDatabase } from "./db";
import { app } from "./app";
import { config } from "./config";

initializeDatabase()
  .then(() =>
    app.listen(config.port, () =>
      console.log(`Backend em http://localhost:${config.port}`),
    ),
  )
  .catch((error) => {
    console.error("Falha ao inicializar banco de dados:", error);
    process.exit(1);
  });

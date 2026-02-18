import express from "express";
import dotenv from "dotenv";
import sequelize from "./src/db.js";
import "./src/models/index.js";
import routes from "./src/routes/index.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import path from "path";
import fs from "fs";
import https from "https";
import http from "http";
import { engine } from "express-handlebars";


dotenv.config();
const app = express();

// Configurazione Handlebars
app.engine(
  "hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(process.cwd(), "src/views/layouts"),
  })
);
app.set("view engine", "hbs");
app.set("views", path.join(process.cwd(), "src/views"));

app.use(express.json()); //vedi che il server ritorna json
app.use("/api", routes);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(errorHandler);

const PORT = process.env.PORT || 3000;



(async () => {
  try {
    await sequelize.authenticate();
    console.log("connessione al database avvenuta con successo");

    await sequelize.sync();
    console.log("modelli sincronizzati");

    if (process.env.NODE_ENV === 'production') {
      const key = fs.readFileSync(path.join(process.cwd(), 'certificati', 'privkey.pem'));
      const cert = fs.readFileSync(path.join(process.cwd(), 'certificati', 'fullchain.pem'));
      https.createServer({ key, cert }, app).listen(PORT, () => {
        console.log(`🔐 HTTPS prod server on :${PORT}`);
      });
    } else {
      http.createServer(app).listen(PORT, () => {
        console.log(`🚀 HTTP dev server on :${PORT}`);
      });
    }
  } catch (err) {
    console.error("Startup error:", err);
    process.exit(1);
  }
})();

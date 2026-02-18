import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config(); //avviare la configurazione di dotenv per poterlo utilizzare

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    port: process.env.DB_PORT,
    logging: process.env.NODE_ENV !== 'production' ? console.log : false, // log solo in dev
  }
);

export default sequelize;
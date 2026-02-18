import { DataTypes } from "sequelize";
import sequelize from "../db.js";

const Ruolo = sequelize.define(
  "Ruolo",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    ordine: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "ruoli",
    timestamps: true,
  }
);

export default Ruolo;


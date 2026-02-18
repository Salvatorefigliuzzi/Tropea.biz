import { DataTypes } from "sequelize";
import sequelize from "../db.js";

const RuoloUtente = sequelize.define(
  "RuoloUtente",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ruoloId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "ruoli_utenti",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["userId", "ruoloId"],
      },
    ],
  }
);

export default RuoloUtente;


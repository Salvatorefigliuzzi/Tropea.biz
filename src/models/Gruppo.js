import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Gruppo extends Model {}

Gruppo.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    alias: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    ordine: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    icona: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "Gruppo",
    tableName: "gruppi",
    timestamps: true,
  }
);

export default Gruppo;

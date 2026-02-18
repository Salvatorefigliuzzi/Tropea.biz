import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Permesso extends Model {}

Permesso.init(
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
    gruppoId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Può essere null se il permesso non appartiene a nessun gruppo
    },
  },
  {
    sequelize,
    modelName: "Permesso",
    tableName: "permessi",
    timestamps: true,
  }
);

export default Permesso;

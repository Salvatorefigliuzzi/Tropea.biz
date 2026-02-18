import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class RuoloPermesso extends Model {}

RuoloPermesso.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    ruoloId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    permessoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "RuoloPermesso",
    tableName: "ruoli_permessi",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["ruoloId", "permessoId"],
      },
    ],
  }
);

export default RuoloPermesso;

import { DataTypes } from "sequelize";
import sequelize from "../db.js";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    surname: {
      type: DataTypes.STRING,
      allowNull: true
    },
    privacyAcceptedAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    policyAcceptedAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    confirmationToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    confirmationTokenExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    resetToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    resetTokenExpires: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  
  {
    tableName: "users",
    timestamps: true,

    defaultScope: {
      attributes: {
        exclude: ["password"]
      }
    },

    // (opzionale) scope esplicito se ti serve la password
    scopes: {
      withPassword: {
        attributes: {}
      }
    }
  },
  

);

export default User;

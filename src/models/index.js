import User from "./User.js";

import Ruolo from "./Ruolo.js";
import RuoloUtente from "./RuoloUtente.js";
import Permesso from "./Permesso.js";
import RuoloPermesso from "./RuoloPermesso.js";
import Gruppo from "./Gruppo.js";



User.hasMany(RuoloUtente, {
  foreignKey: "userId",
  as: "ruoliUtente",
  onDelete: "CASCADE",
});

RuoloUtente.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Ruolo.hasMany(RuoloUtente, {
  foreignKey: "ruoloId",
  as: "ruoliUtente",
  onDelete: "CASCADE",
});

RuoloUtente.belongsTo(Ruolo, {
  foreignKey: "ruoloId",
  as: "ruolo",
});

User.belongsToMany(Ruolo, {
  through: RuoloUtente,
  foreignKey: "userId",
  as: "ruoli",
});

Ruolo.belongsToMany(User, {
  through: RuoloUtente,
  foreignKey: "ruoloId",
  as: "users",
});

// Relazioni per Permessi

// Ruolo hasMany RuoloPermesso
Ruolo.hasMany(RuoloPermesso, {
  foreignKey: "ruoloId",
  as: "ruoliPermessi",
  onDelete: "CASCADE",
});

// RuoloPermesso belongsTo Ruolo
RuoloPermesso.belongsTo(Ruolo, {
  foreignKey: "ruoloId",
  as: "ruolo",
});

// Permesso hasMany RuoloPermesso
Permesso.hasMany(RuoloPermesso, {
  foreignKey: "permessoId",
  as: "ruoliPermessi",
  onDelete: "CASCADE",
});

// RuoloPermesso belongsTo Permesso
RuoloPermesso.belongsTo(Permesso, {
  foreignKey: "permessoId",
  as: "permesso",
});

// Relazioni Many-to-Many Ruolo <-> Permesso tramite RuoloPermesso
Ruolo.belongsToMany(Permesso, {
  through: RuoloPermesso,
  foreignKey: "ruoloId",
  as: "permessi",
});

Permesso.belongsToMany(Ruolo, {
  through: RuoloPermesso,
  foreignKey: "permessoId",
  as: "ruoli",
});

// Relazioni Gruppo
Gruppo.hasMany(Permesso, {
  foreignKey: "gruppoId",
  as: "permessi",
  onDelete: "SET NULL",
});

Permesso.belongsTo(Gruppo, {
  foreignKey: "gruppoId",
  as: "gruppo",
});

export { User, Ruolo, RuoloUtente, Permesso, RuoloPermesso, Gruppo };

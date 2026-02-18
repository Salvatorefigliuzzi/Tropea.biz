const PERMISSIONS = [
  // Gruppi
  { nome: "gruppi.read", alias: "Visualizza Gruppi" },
  { nome: "gruppi.create", alias: "Crea Gruppo" },
  { nome: "gruppi.update", alias: "Modifica Gruppo" },
  { nome: "gruppi.delete", alias: "Elimina Gruppo" },


  // Permessi
  { nome: "permessi.read", alias: "Visualizza Permessi" },
  { nome: "permessi.create", alias: "Crea Permesso" },
  { nome: "permessi.update", alias: "Modifica Permesso" },
  { nome: "permessi.delete", alias: "Elimina Permesso" },

  
  // Ruoli
  { nome: "ruoli.read", alias: "Visualizza Ruoli" },
  { nome: "ruoli.create", alias: "Crea Ruolo" },
  { nome: "ruoli.update", alias: "Modifica Ruolo" },
  { nome: "ruoli.delete", alias: "Elimina Ruolo" },
  { nome: "ruoli.assign", alias: "Assegna Ruolo a Utente" },
  { nome: "ruoli.unassign", alias: "Rimuovi Ruolo da Utente" },

  // Users
  { nome: "users.read", alias: "Visualizza Utenti" },
  { nome: "users.create", alias: "Crea Utente" },
  { nome: "users.update", alias: "Modifica Utente" },
  { nome: "users.delete", alias: "Elimina Utente" },
  { nome: "users.me.read", alias: "Visualizza Proprio Profilo" },
  { nome: "users.me.update", alias: "Modifica Proprio Profilo" },
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;

    for (const p of PERMISSIONS) {
      const existing = await queryInterfaceInstance.sequelize.query(
        `SELECT id FROM permessi WHERE nome = '${p.nome}' LIMIT 1`,
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (existing.length === 0) {
        await queryInterfaceInstance.bulkInsert('permessi', [{
          nome: p.nome,
          alias: p.alias,
          createdAt: new Date(),
          updatedAt: new Date()
        }]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;
    const names = PERMISSIONS.map(p => p.nome);
    await queryInterfaceInstance.bulkDelete('permessi', { nome: names });
  }
};

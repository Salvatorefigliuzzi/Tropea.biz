const GROUPS_CONFIG = [
  { 
    nome: "Users", 
    alias: "Gestione Utenti",
    prefixes: ["users."],
    ordine: 1,
    icona: "FaUserCircle"
  },
  { 
    nome: "Ruoli", 
    alias: "Gestione Ruoli",
    prefixes: ["ruoli."],
    ordine: 2,
    icona: "FaLock"
  },
  { 
    nome: "Gruppi", 
    alias: "Gestione Gruppi",
    prefixes: ["gruppi."],
    ordine: 3,
    icona: "FaUsers"
  },
  { 
    nome: "Permessi", 
    alias: "Gestione Permessi",
    prefixes: ["permessi."],
    ordine: 4,
    icona: "FaKey"
  },
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;

    for (const group of GROUPS_CONFIG) {
      const existing = await queryInterfaceInstance.sequelize.query(
        `SELECT id FROM gruppi WHERE nome = '${group.nome}' LIMIT 1`,
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (existing.length === 0) {
        await queryInterfaceInstance.bulkInsert('gruppi', [{
          nome: group.nome,
          alias: group.alias,
          ordine: group.ordine,
          icona: group.icona,
          createdAt: new Date(),
          updatedAt: new Date()
        }]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;
    const names = GROUPS_CONFIG.map(g => g.nome);
    await queryInterfaceInstance.bulkDelete('gruppi', { nome: names });
  }
};

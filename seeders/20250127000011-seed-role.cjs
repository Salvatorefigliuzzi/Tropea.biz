module.exports = {
  async up(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;

    const rolesConfig = [
      { nome: "ADMIN", ordine: 1 },
      { nome: "GESTORE", ordine: 2 },
      { nome: "RESPONSABILE", ordine: 3 }
    ];

    for (const roleConfig of rolesConfig) {
      const roles = await queryInterfaceInstance.sequelize.query(
        `SELECT id FROM ruoli WHERE nome = '${roleConfig.nome}' LIMIT 1`,
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (roles.length === 0) {
        await queryInterfaceInstance.bulkInsert('ruoli', [{
          nome: roleConfig.nome,
          ordine: roleConfig.ordine,
          createdAt: new Date(),
          updatedAt: new Date()
        }]);
      } else {
        await queryInterfaceInstance.sequelize.query(
          `UPDATE ruoli SET ordine = ${roleConfig.ordine} WHERE nome = '${roleConfig.nome}'`
        );
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;
    await queryInterfaceInstance.bulkDelete('ruoli', { nome: ["ADMIN", "GESTORE", "RESPONSABILE"] });
  }
};

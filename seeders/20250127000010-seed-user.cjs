const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;
    
    const hashedPassword = await bcrypt.hash("password", 10);
    
    const usersToCreate = [
      {
        email: "admin@example.com",
        password: hashedPassword,
        name: "Admin",
        surname: "Admin",
        privacyAcceptedAt: new Date(),
        policyAcceptedAt: new Date(),
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        email: "user@example.com",
        password: hashedPassword,
        name: "Responsabile",
        surname: "User",
        privacyAcceptedAt: new Date(),
        policyAcceptedAt: new Date(),
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        email: "gestore@example.com",
        password: hashedPassword,
        name: "Gestore",
        surname: "User",
        privacyAcceptedAt: new Date(),
        policyAcceptedAt: new Date(),
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    for (const user of usersToCreate) {
      const existingUser = await queryInterfaceInstance.sequelize.query(
        `SELECT id FROM users WHERE email = '${user.email}' LIMIT 1`,
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (existingUser.length === 0) {
        await queryInterfaceInstance.bulkInsert('users', [user]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;
    await queryInterfaceInstance.bulkDelete('users', { email: ["admin@example.com", "gestore@example.com", "user@example.com"] });
  }
};

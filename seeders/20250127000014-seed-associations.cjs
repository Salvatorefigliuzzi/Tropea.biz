const GROUPS_CONFIG = [
  { nome: "Gruppi", prefixes: ["gruppi."] },
  { nome: "Permessi", prefixes: ["permessi."] },
  { nome: "Ruoli", prefixes: ["ruoli."] },
  { nome: "Users", prefixes: ["users."] },
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const queryInterfaceInstance = queryInterface.context || queryInterface;

    // --- 1. ADMIN SETUP ---
    // 1.1 Assign ADMIN role to admin user
    const users = await queryInterfaceInstance.sequelize.query(
      "SELECT id FROM users WHERE email = 'admin@example.com' LIMIT 1",
      { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
    );
    
    const adminRoles = await queryInterfaceInstance.sequelize.query(
      "SELECT id FROM ruoli WHERE nome = 'ADMIN' LIMIT 1",
      { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
    );

    if (users.length > 0 && adminRoles.length > 0) {
      const userId = users[0].id;
      const roleId = adminRoles[0].id;

      const existingLink = await queryInterfaceInstance.sequelize.query(
        `SELECT id FROM ruoli_utenti WHERE userId = ${userId} AND ruoloId = ${roleId} LIMIT 1`,
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (existingLink.length === 0) {
        await queryInterfaceInstance.bulkInsert('ruoli_utenti', [{
          userId: userId,
          ruoloId: roleId,
          createdAt: new Date(),
          updatedAt: new Date()
        }]);
      }

      // 1.2 Assign All Permissions to ADMIN Role
      const allPermissions = await queryInterfaceInstance.sequelize.query(
        "SELECT id FROM permessi",
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      const permissionInserts = [];
      for (const p of allPermissions) {
        const exists = await queryInterfaceInstance.sequelize.query(
          `SELECT id FROM ruoli_permessi WHERE ruoloId = ${roleId} AND permessoId = ${p.id} LIMIT 1`,
          { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
        );
        
        if (exists.length === 0) {
          permissionInserts.push({
            ruoloId: roleId,
            permessoId: p.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      }

      if (permissionInserts.length > 0) {
        await queryInterfaceInstance.bulkInsert('ruoli_permessi', permissionInserts);
      }
    }

    // --- 2. RESPONSABILE ROLE SETUP ---
    const userRoles = await queryInterfaceInstance.sequelize.query(
      "SELECT id FROM ruoli WHERE nome = 'RESPONSABILE' LIMIT 1",
      { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
    );

    if (userRoles.length > 0) {
      const userRoleId = userRoles[0].id;
      
      // 2.1 Assign specific permissions for RESPONSABILE role
      const userPermissions = await queryInterfaceInstance.sequelize.query(
        "SELECT id FROM permessi WHERE nome IN ('users.me.read', 'users.me.update')",
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      const userPermissionInserts = [];
      for (const p of userPermissions) {
        const exists = await queryInterfaceInstance.sequelize.query(
          `SELECT id FROM ruoli_permessi WHERE ruoloId = ${userRoleId} AND permessoId = ${p.id} LIMIT 1`,
          { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
        );
        
        if (exists.length === 0) {
          userPermissionInserts.push({
            ruoloId: userRoleId,
            permessoId: p.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      }

      if (userPermissionInserts.length > 0) {
        await queryInterfaceInstance.bulkInsert('ruoli_permessi', userPermissionInserts);
      }

      // 2.2 Assign USER role to Standard User
      const standardUsers = await queryInterfaceInstance.sequelize.query(
        "SELECT id FROM users WHERE email = 'user@example.com' LIMIT 1",
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (standardUsers.length > 0) {
        const standardUserId = standardUsers[0].id;
        
        const existingStandardUserLink = await queryInterfaceInstance.sequelize.query(
          `SELECT id FROM ruoli_utenti WHERE userId = ${standardUserId} AND ruoloId = ${userRoleId} LIMIT 1`,
          { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
        );

        if (existingStandardUserLink.length === 0) {
          await queryInterfaceInstance.bulkInsert('ruoli_utenti', [{
            userId: standardUserId,
            ruoloId: userRoleId,
            createdAt: new Date(),
            updatedAt: new Date()
          }]);
        }
      }
    }

    // --- 2.5 GESTORE ROLE SETUP ---
    const gestoreRoles = await queryInterfaceInstance.sequelize.query(
      "SELECT id FROM ruoli WHERE nome = 'GESTORE' LIMIT 1",
      { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
    );

    if (gestoreRoles.length > 0) {
      const gestoreRoleId = gestoreRoles[0].id;
      
      // 2.5.1 Assign specific permissions for GESTORE role
      const gestorePermissions = await queryInterfaceInstance.sequelize.query(
        "SELECT id FROM permessi WHERE nome IN ('ruoli.read', 'ruoli.assign', 'ruoli.unassign', 'users.read', 'users.create', 'users.update', 'users.delete', 'users.me.read', 'users.me.update')",
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      const gestorePermissionInserts = [];
      for (const p of gestorePermissions) {
        const exists = await queryInterfaceInstance.sequelize.query(
          `SELECT id FROM ruoli_permessi WHERE ruoloId = ${gestoreRoleId} AND permessoId = ${p.id} LIMIT 1`,
          { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
        );
        
        if (exists.length === 0) {
          gestorePermissionInserts.push({
            ruoloId: gestoreRoleId,
            permessoId: p.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      }

      if (gestorePermissionInserts.length > 0) {
        await queryInterfaceInstance.bulkInsert('ruoli_permessi', gestorePermissionInserts);
      }

      // 2.5.2 Assign GESTORE role to Gestore User
      const gestoreUsers = await queryInterfaceInstance.sequelize.query(
        "SELECT id FROM users WHERE email = 'gestore@example.com' LIMIT 1",
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (gestoreUsers.length > 0) {
        const gestoreUserId = gestoreUsers[0].id;
        
        const existingGestoreUserLink = await queryInterfaceInstance.sequelize.query(
          `SELECT id FROM ruoli_utenti WHERE userId = ${gestoreUserId} AND ruoloId = ${gestoreRoleId} LIMIT 1`,
          { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
        );

        if (existingGestoreUserLink.length === 0) {
          await queryInterfaceInstance.bulkInsert('ruoli_utenti', [{
            userId: gestoreUserId,
            ruoloId: gestoreRoleId,
            createdAt: new Date(),
            updatedAt: new Date()
          }]);
        }
      }
    }

    // --- 3. Update Permissions Group IDs ---
    for (const config of GROUPS_CONFIG) {
      const group = await queryInterfaceInstance.sequelize.query(
        `SELECT id FROM gruppi WHERE nome = '${config.nome}' LIMIT 1`,
        { type: queryInterfaceInstance.sequelize.QueryTypes.SELECT }
      );

      if (group.length > 0) {
        const groupId = group[0].id;
        
        for (const prefix of config.prefixes) {
          await queryInterfaceInstance.sequelize.query(
            `UPDATE permessi SET gruppoId = ${groupId} WHERE nome LIKE '${prefix}%'`,
            { type: queryInterfaceInstance.sequelize.QueryTypes.UPDATE }
          );
        }
      }
    }
  },

  async down(queryInterface, Sequelize) {
    // Optional: Remove associations
  }
};

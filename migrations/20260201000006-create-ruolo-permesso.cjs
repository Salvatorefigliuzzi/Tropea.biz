'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ruoli_permessi', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      ruoloId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'ruoli',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      permessoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'permessi',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    await queryInterface.addConstraint('ruoli_permessi', {
      fields: ['ruoloId', 'permessoId'],
      type: 'unique',
      name: 'unique_ruolo_permesso'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ruoli_permessi');
  }
};

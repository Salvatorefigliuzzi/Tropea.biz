'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ruoli_utenti', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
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
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    await queryInterface.addConstraint('ruoli_utenti', {
      fields: ['userId', 'ruoloId'],
      type: 'unique',
      name: 'unique_user_ruolo'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ruoli_utenti');
  }
};

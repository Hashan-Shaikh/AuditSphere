'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Assessments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      name: {
        type: Sequelize.STRING
      },
      type: {
        type: Sequelize.STRING
      },
      description: {
        type: Sequelize.TEXT
      },
      isMasterTemplate: {
        type: Sequelize.BOOLEAN
      },
      projectId: {
        type: Sequelize.INTEGER
      },
      overallTargets: {
        type: Sequelize.TEXT,
        defaultValue: null,
      },
      individualTargets: {
        type: Sequelize.TEXT,
        defaultValue: null,
      },
      isDeleted: {
        defaultValue: false,
        type: Sequelize.BOOLEAN
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    }
    )
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Assessments')
  }
};
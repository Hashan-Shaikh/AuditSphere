'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Actionregisters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      clientId: {
        type: Sequelize.INTEGER
      },
      projectId: {
        type: Sequelize.INTEGER
      },
      assessmentId: {
        type: Sequelize.INTEGER,
      },
      checklistId: {
        type: Sequelize.INTEGER,
      },
      questionId: {
        type: Sequelize.INTEGER
      },
      prevStatus: {
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.STRING
      },
      isAdminReview: {
        defaultValue: false,
        type: Sequelize.BOOLEAN,
      },
      location: {
        type: Sequelize.STRING
      },
      action: {
        type: Sequelize.TEXT
      },
      priority: {
        type: Sequelize.STRING
      },
      source: {
        type: Sequelize.STRING
      },
      responsible: {
        type: Sequelize.STRING
      },
      planDate: {
        type: Sequelize.DATE
      },
      comment: {
        type: Sequelize.TEXT,
      },
      doDate: {
        type: Sequelize.DATE
      },
      actDate: {
        type: Sequelize.DATE
      },
      checkDate: {
        type: Sequelize.DATE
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
    await queryInterface.dropTable('Actionregisters')
  }
};
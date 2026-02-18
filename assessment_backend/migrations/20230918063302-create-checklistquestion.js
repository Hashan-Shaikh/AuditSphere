'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Checklistquestions', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      title: {
        type: Sequelize.STRING
      },
      checklistId: {
        type: Sequelize.INTEGER
      },
      status: {
        type: Sequelize.STRING,
        defaultValue: false,
      },
      oneMonthPmFrequency: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      threeMonthPmFrequency: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      sixMonthPmFrequency: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      twelveMonthPmFrequency: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      isDeleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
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
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Checklistquestions');
  }
};
'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Mediafiles', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      title: {
        type: Sequelize.TEXT
      },
      caption: {
        type: Sequelize.TEXT
      },
      systemFileName: {
        type: Sequelize.STRING
      },
      questionId: {
        type: Sequelize.INTEGER
      },
      fieldtypeId: {
        type: Sequelize.INTEGER
      },
      assessmentId: {
        type: Sequelize.INTEGER
      },
      type: {
        type: Sequelize.STRING
      },
      isDeleted: {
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Mediafiles');
  }
};
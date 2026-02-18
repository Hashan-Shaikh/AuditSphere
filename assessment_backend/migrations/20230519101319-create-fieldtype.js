'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Fieldtypes',  {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      assessmentId: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      checklistId: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      name: {
        type: Sequelize.TEXT
      },
      columnIdName: {
        type: Sequelize.STRING
      },
      type: {
        type: Sequelize.STRING
      },
      options: {
        type: Sequelize.STRING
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
    await queryInterface.dropTable('Fieldtypes')
  }
};
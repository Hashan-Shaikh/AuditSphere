'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Checklists', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      projectId: {
        type: Sequelize.INTEGER
      },
      title: {
        type: Sequelize.STRING
      },
      description: {
        type: Sequelize.TEXT
      },
      isMasterTemplate: {
        type: Sequelize.BOOLEAN
      },
      type: {
        type: Sequelize.STRING
      },
      workOrderNo: {
        type: Sequelize.STRING
      },
      equipmentModel: {
        type: Sequelize.STRING
      },
      equipmentSerialNo: {
        type: Sequelize.STRING
      },
      ptwNo: {
        type: Sequelize.STRING
      },
      recordDate: {
        type: Sequelize.DATE
      },
      unitTagNo: {
        type: Sequelize.STRING
      },
      area: {
        type: Sequelize.TEXT
      },
      pmFrequency: {
        type: Sequelize.STRING
      },
      motorAmpsL1: {
        type: Sequelize.STRING
      },
      motorAmpsL2: {
        type: Sequelize.STRING
      },
      motorAmpsL3: {
        type: Sequelize.STRING
      },
      voltsL1L2: {
        type: Sequelize.STRING
      },
      voltsL1L3: {
        type: Sequelize.STRING
      },
      voltsL2L3: {
        type: Sequelize.STRING
      },
      meggerT1g: {
        type: Sequelize.STRING
      },
      meggerT2g: {
        type: Sequelize.STRING
      },
      meggerT3g: {
        type: Sequelize.STRING
      },
      meggerT1T2: {
        type: Sequelize.STRING
      },
      meggerT2T3: {
        type: Sequelize.STRING
      },
      meggerT3T1: {
        type: Sequelize.STRING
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
    await queryInterface.dropTable('Checklists');
  }
};
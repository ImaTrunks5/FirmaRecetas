import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export class Vinculo extends Model {
  declare id_vinculo: number;
  declare id_paciente: number;
  declare id_medico: number;
}

Vinculo.init(
  {
    id_vinculo: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    id_paciente: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'paciente',
        key: 'id_paciente',
      },
    },
    id_medico: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'medico',
        key: 'id_medico',
      },
    },
  },
  {
    sequelize,
    modelName: 'Vinculo',
    tableName: 'vinculo_paciente_medico',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        unique: true,
        fields: ['id_medico', 'id_paciente']
      }
    ]
  },
);

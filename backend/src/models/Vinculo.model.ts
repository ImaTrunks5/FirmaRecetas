import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Vinculo extends Model{
  declare id_paciente: number;
  declare id_medico: number;
}

Vinculo.init(
  {
    id_paciente: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    id_medico: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
  },
  {
    sequelize,
    modelName: 'Vinculo',
    tableName: 'vinculo_paciente_medico',
    timestamps: false,
    freezeTableName: true,
  },
);
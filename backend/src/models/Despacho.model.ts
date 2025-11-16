import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Despacho extends Model{
  declare id_despacho: number;
  declare id_medicamento: number;
  declare id_farmacia: number;
  declare cantidad: number;
  declare fecha: Date;
  declare firma_digital: string;
}

Despacho.init(
  {
    id_despacho: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    id_medicamento: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull:false,
        references: {
            model: 'medicamentos',
            key: 'id_medicamento',
        },
    },
    id_farmacia: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'farmacia',
            key: 'id_farmacia',
        },
    },
    cantidad: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
    fecha: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
    firma_digital: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Medicamentos',
    tableName: 'medicamentos',
    timestamps: false,
    freezeTableName: true,
  },
);
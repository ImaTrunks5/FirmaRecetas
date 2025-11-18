import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Medicamentos extends Model{
  declare id_medicamento: number;
  declare id_receta: number;
  declare nombre_medicamento: string;
  declare especificaciones: string;
  declare cantidad: number;
}

Medicamentos.init(
  {
    id_medicamento: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    id_receta: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'recetas',
            key: 'id_recetas',
        },
    },
    nombre_medicamento: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    especificaciones: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    cantidad: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
    estatus: {
        type: DataTypes.ENUM('S', 'SP', 'NS'),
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
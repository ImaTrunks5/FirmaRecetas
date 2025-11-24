import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Catalogo extends Model{
  declare id_producto: number;
  declare nombre_medicamento: string;
  declare forma_farmaceutica: string;
  declare concentracion: string;
  declare presentacion: string;
}

Catalogo.init(
  {
    id_producto: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    nombre_medicamento: {
        type: DataTypes.STRING(150),
        allowNull: false,
    },
    forma_farmaceutica: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    concentracion: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    presentacion: {
        type: DataTypes.STRING(255),
        allowNull: false
    }
    
  },
  {
    sequelize,
    modelName: 'Catalogo',
    tableName: 'catalogo_medicamentos',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        unique: true,
        fields: ['nombre_medicamento', 'forma_farmaceutica', 'concentracion', 'presentacion']
      }
    ]
  },
);
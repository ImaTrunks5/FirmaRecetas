import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Paciente extends Model{
  declare id_paciente: number;
  declare id_usuario: number | null;
  declare nombre_completo: string;
  declare fecha_nacimiento: Date;
  declare CURP: string;
  declare email: string;
  declare peso: number;
  declare estatura: number;
  declare alergias: string;
}

Paciente.init(
  {
    id_paciente: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    id_usuario: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        defaultValue: null,
        references: {
            model: 'usuario',
            key: 'id_usuario',
        },
    },
    nombre_completo: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    fecha_nacimiento: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    CURP: {
        type: DataTypes.STRING(18),
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: false,
        validate: {
          isEmail: true
        }
    },
    peso: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    estatura: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    alergias: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    
  },
  {
    sequelize,
    modelName: 'Paciente',
    tableName: 'paciente',
    timestamps: false,
    freezeTableName: true,
  },
);
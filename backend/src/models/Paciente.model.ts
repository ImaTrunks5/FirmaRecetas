import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Paciente extends Model{
  declare id_paciente: number;
  declare nombre_completo: string;
  declare fecha_nacimiento: Date;
  declare CURP: string;
  declare email: string;
  declare peso: number | null;
  declare estatura: number | null;
  declare alergias: string | null;
}

Paciente.init(
  {
    id_paciente: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    nombre_completo: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    fecha_nacimiento: {
        type: DataTypes.DATE,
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
    modelName: 'Pacientes',
    tableName: 'pacientes',
    timestamps: false,
    freezeTableName: true,
  },
);
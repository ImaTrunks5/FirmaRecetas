import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

enum EstadoReceta {
  Vigente = 'VI',
  Surtida = 'S',
  Vencida = 'VE',
}

export class Recetas extends Model{
  declare id_receta: number;
  declare id_medico: number;
  declare id_paciente: number;
  declare folio: string;
  declare fecha_expedicion: Date;
  declare padecimiento: string;
  declare temperatura: number | null;
  declare presion: number | null;
  declare oxigenacion: number | null;
  declare firma_digital: string;
  declare estado: EstadoReceta;

}

Recetas.init(
  {
    id_receta: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    id_medico: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'medico',
        key: 'id_medico',
      },
    },
    id_paciente: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'pacientes',
        key: 'id_paciente',
      },
    },
    folio: {
      type: DataTypes.STRING(36),
      allowNull: false,
      unique: true,
    },
    fecha_expedicion: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    padecimiento: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    temperatura: { 
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    presion: { 
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    oxigenacion: { 
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    firma_digital: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    estado: {
      type: DataTypes.ENUM('VI', 'S', 'VE'),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Recetas',
    tableName: 'recetas',
    timestamps: false,
    freezeTableName: true,
  },
);
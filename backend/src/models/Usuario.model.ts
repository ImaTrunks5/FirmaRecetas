import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

enum RolUsuario {
  Medico = 'M',
  Farmacia = 'F',
  Admin = 'A',
  Paciente = 'P',
}

enum EstadoUsuario {
  Activo = 'A',
  Pendiente = 'P',
  Inactivo = 'I',
  Suspendido = 'S',
}

export class Usuario extends Model {
  declare id_usuario: number;
  declare email: string;
  declare password: string;
  declare rol: RolUsuario;
  declare estatus_cuenta: EstadoUsuario;
}

Usuario.init(
  {
    id_usuario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    email: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    rol: {
      type: DataTypes.ENUM(...Object.values(RolUsuario)),
      allowNull: false,
    },
    estatus_cuenta: {
      type: DataTypes.ENUM(...Object.values(EstadoUsuario)),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Usuario',
    tableName: 'usuario',
    timestamps: false,
    freezeTableName: true,
  },
);

import { Usuario } from './Usuario.model';
import { Medico } from './Medico.model';
import { Farmacia } from './Farmacia.model';
import { Llaves } from './Llaves.model';
import { Recetas } from './Recetas.model';
import { Despacho } from './Despacho.model';
import { Medicamentos } from './Medicamentos.model';
import { Paciente } from './Paciente.model';
import { Vinculo } from './Vinculo.model';
import { Catalogo } from './Catalogo.model';
import { Inventario } from './Inventario.model';
import { Ticket } from './Ticket.model';

// Relaciones Usuario-Medico
Usuario.hasOne(Medico, { foreignKey: 'id_usuario', onDelete: 'CASCADE' });
Medico.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });

// Relaciones Usuario-Farmacia
Usuario.hasOne(Farmacia, { foreignKey: 'id_usuario', onDelete: 'CASCADE' });
Farmacia.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });

// Relaciones Usuario-Llaves
Usuario.hasOne(Llaves, { foreignKey: 'id_usuario', onDelete: 'CASCADE', as: 'llave' });
Llaves.belongsTo(Usuario, { foreignKey: 'id_usuario' });

// Relaciones Usuario-Paciente
Usuario.hasOne(Paciente, { foreignKey: 'id_usuario', onDelete: 'SET NULL' });
Paciente.belongsTo(Usuario, { foreignKey: 'id_usuario' });

// Relaciones Medico-Recetas
Medico.hasMany(Recetas, { foreignKey: 'id_medico', onDelete: 'CASCADE' });
Recetas.belongsTo(Medico, { foreignKey: 'id_medico', as: 'medico' });

// Relaciones Paciente-Recetas
Paciente.hasMany(Recetas, { foreignKey: 'id_paciente', onDelete: 'CASCADE', as: 'recetas' });
Recetas.belongsTo(Paciente, { foreignKey: 'id_paciente', as: 'paciente' });

// Relaciones Paciente - Vinculo
Paciente.hasMany(Vinculo, { foreignKey: 'id_paciente', onDelete: 'CASCADE' });
Vinculo.belongsTo(Paciente, { foreignKey: 'id_paciente' });

// Relaciones Medico - Vinculo
Medico.hasMany(Vinculo, { foreignKey: 'id_medico', onDelete: 'CASCADE' });
Vinculo.belongsTo(Medico, { foreignKey: 'id_medico' });

// Relaciones Recetas - Medicamentos
Recetas.hasMany(Medicamentos, { foreignKey: 'id_receta', onDelete: 'CASCADE', as: 'medicamentos' });
Medicamentos.belongsTo(Recetas, { foreignKey: 'id_receta' });

// Relacion Medicamentos - Despacho
Medicamentos.hasMany(Despacho, { foreignKey: 'id_medicamento', onDelete: 'CASCADE' });
Despacho.belongsTo(Medicamentos, { foreignKey: 'id_medicamento' });

// Relaciones Medicamento - Catálogo
Catalogo.hasMany(Medicamentos, { foreignKey: 'id_producto' });
Medicamentos.belongsTo(Catalogo, { foreignKey: 'id_producto', as: 'detalle_producto' });

// Relaciones Farmacia - Ticket
Farmacia.hasMany(Ticket, { foreignKey: 'id_farmacia', onDelete: 'CASCADE' });
Ticket.belongsTo(Farmacia, { foreignKey: 'id_farmacia' });

// Relacion  Ticket - Despacho
Ticket.hasMany(Despacho, { foreignKey: 'id_ticket', onDelete: 'CASCADE' });
Despacho.belongsTo(Ticket, { foreignKey: 'id_ticket' });

// Relaciones Farmacia - Inventario
Farmacia.hasMany(Inventario, { foreignKey: 'id_farmacia', onDelete: 'CASCADE' });
Inventario.belongsTo(Farmacia, { foreignKey: 'id_farmacia' });

// Relaciones Catálogo - Inventario
Catalogo.hasMany(Inventario, { foreignKey: 'id_producto' });
Inventario.belongsTo(Catalogo, { foreignKey: 'id_producto' });

export {
  Usuario,
  Medico,
  Farmacia,
  Llaves,
  Recetas,
  Despacho,
  Medicamentos,
  Paciente,
  Vinculo,
  Catalogo,
  Inventario,
  Ticket,
};

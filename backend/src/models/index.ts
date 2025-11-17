import { Usuario } from './Usuario.model';
import { Medico } from './Medico.model';
import { Farmacia } from './Farmacia.model';
import { Llaves } from './Llaves.model';
import { Recetas } from './Recetas.model';
import { Despacho } from './Despacho.model';
import { Medicamentos } from './Medicamentos.model';
import { Paciente } from './Paciente.model';
import { Vinculo } from './Vinculo.model';

// Relaciones Usuario-Medico
Usuario.hasOne(Medico, {
  foreignKey: 'id_usuario',
  onDelete: 'CASCADE',
});

Medico.belongsTo(Usuario, {
  foreignKey: 'id_usuario',
  as: 'usuario'
});

// Relaciones Usuario-Farmacia
Usuario.hasOne(Farmacia, {
  foreignKey: 'id_usuario',
  onDelete: 'CASCADE',
});

Farmacia.belongsTo(Usuario, {
  foreignKey: 'id_usuario',
});

// Relaciones Usuario-Llaves
Usuario.hasOne(Llaves, {
  foreignKey: 'id_usuario',
  onDelete: 'CASCADE',
  as: 'llave'
});

Llaves.belongsTo(Usuario, {
  foreignKey: 'id_usuario',
});

// Relaciones Medico-Recetas
Medico.hasMany(Recetas, {
  foreignKey: 'id_medico',
  onDelete: 'CASCADE',
});

Recetas.belongsTo(Medico, {
  foreignKey: 'id_medico',
  as: 'medico'
});

// Relaciones Recetas-Medicamentos
Recetas.hasMany(Medicamentos, {
  foreignKey: 'id_receta',
  onDelete: 'CASCADE',
});

Medicamentos.belongsTo(Recetas, {
  foreignKey: 'id_receta',
});

// Relaciones Medicamentos-Despacho
Medicamentos.hasMany(Despacho, {
  foreignKey: 'id_medicamentos',
  onDelete: 'CASCADE',
});

Despacho.belongsTo(Medicamentos, {
  foreignKey: 'id_medicamentos',
});

// Relaciones Farmacia-Despacho
Farmacia.hasOne(Despacho, {
  foreignKey: 'id_farmacia',
  onDelete: 'CASCADE',
});

Despacho.belongsTo(Farmacia, {
  foreignKey: 'id_farmacia',
});

// Relaciones Paciente-Recetas
Paciente.hasMany(Recetas, {
  foreignKey: 'id_paciente',
  onDelete: 'CASCADE',
});

Recetas.belongsTo(Paciente, {
  foreignKey: 'id_paciente',
});

// Relaciones Paciente-Vinculo
Paciente.hasMany(Vinculo, {
  foreignKey: 'id_vinculo',
  onDelete: 'CASCADE',
});

Vinculo.belongsTo(Paciente, {
  foreignKey: 'id_vinculo',
});

// Relaciones Medico-Vinculo
Medico.hasMany(Vinculo, {
  foreignKey: 'id_vinculo',
  onDelete: 'CASCADE',
});

Vinculo.belongsTo(Medico, {
  foreignKey: 'id_vinculo',
});

export { Usuario, Medico, Farmacia, Llaves, Recetas, Despacho, Medicamentos, Paciente, Vinculo };

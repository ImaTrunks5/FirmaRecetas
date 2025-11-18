CREATE DATABASE IF NOT EXISTS sistema_medico;
USE sistema_medico;

-- USUARIO
DROP TABLE IF EXISTS usuario;
CREATE TABLE usuario (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('M','F','A') NOT NULL,              -- Medico / Farmacia / Admin
    estatus_cuenta ENUM('A','P','I','S') NOT NULL -- Activo / Pendiente / Inactivo / Suspendido
) ENGINE=InnoDB;

-- MEDICO
DROP TABLE IF EXISTS medico;
CREATE TABLE medico (
    id_medico INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT UNIQUE NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    cedula_profesional VARCHAR(20) UNIQUE NOT NULL,
    rfc VARCHAR(13) UNIQUE NOT NULL,
    telefono VARCHAR(10) NOT NULL,

    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- FARMACIA
DROP TABLE IF EXISTS farmacia;
CREATE TABLE farmacia (
    id_farmacia INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT UNIQUE NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    rfc VARCHAR(12) UNIQUE NOT NULL,
    num_licencia_sanitaria VARCHAR(50) UNIQUE NOT NULL,
    nombre_responsable_sanitario VARCHAR(150) NOT NULL,
    telefono VARCHAR(10) NOT NULL,

    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- LLAVES
DROP TABLE IF EXISTS llaves;
CREATE TABLE llaves (
    id_key INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT UNIQUE NOT NULL,
    llave_publica TEXT NOT NULL,

    -- LLAVE PRIVADA
    salt_kdf VARBINARY(32) NOT NULL,
    privkey_iv VARBINARY(12) NOT NULL,
    privkey_tag VARBINARY(16) NOT NULL,
    privkey_ciphertext TEXT NOT NULL,
    hash_clave_firma VARCHAR(512) NOT NULL,

    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- PACIENTES
DROP TABLE IF EXISTS pacientes;
CREATE TABLE pacientes (
    id_paciente INT PRIMARY KEY AUTO_INCREMENT,
    nombre_completo VARCHAR(150) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    CURP varchar(18) UNIQUE NOT NULL,
    email VARCHAR(100) NOT NULL,
    peso FLOAT NOT NULL,
    estatura FLOAT NOT NULL,
    alergias VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- VINCULO MEDICOS Y PACIENTES
DROP TABLE IF EXISTS vinculo_paciente_medico;
CREATE TABLE vinculo_paciente_medico (
    id_vinculo INT PRIMARY KEY AUTO_INCREMENT,
    id_paciente INT NOT NULL,
    id_medico INT NOT NULL,
    FOREIGN KEY (id_medico) REFERENCES medico(id_medico),
    FOREIGN KEY (id_paciente) REFERENCES pacientes(id_paciente),
    UNIQUE(id_medico, id_paciente)
) ENGINE=InnoDB;

-- RECETAS
DROP TABLE IF EXISTS recetas;
CREATE TABLE recetas (
    id_receta INT PRIMARY KEY AUTO_INCREMENT,
    id_medico INT NOT NULL,
    id_paciente INT NOT NULL,
    folio VARCHAR(36) UNIQUE NOT NULL,
    fecha_expedicion DATETIME NOT NULL,
    padecimiento VARCHAR(200) NOT NULL,
    temperatura FLOAT,
    presion FLOAT,
    oxigenacion FLOAT,
    firma_digital VARCHAR(500) NOT NULL, 
    estado ENUM('VI','S','VE') NOT NULL, -- Vigente / Surtido / Vencida

    FOREIGN KEY (id_medico) REFERENCES medico(id_medico),
    FOREIGN KEY (id_paciente) REFERENCES pacientes(id_paciente)
) ENGINE=InnoDB;

-- MEDICAMENTOS
DROP TABLE IF EXISTS medicamentos;
CREATE TABLE medicamentos (
    id_medicamento INT PRIMARY KEY AUTO_INCREMENT,
    id_receta INT NOT NULL,
    nombre_medicamento VARCHAR(100) NOT NULL,
    especificaciones VARCHAR(255) NOT NULL,
    cantidad INT NOT NULL,
    estatus ENUM('S','SP','NS') NOT NULL, -- Surtido / No surtido / Surtido Parcial
    FOREIGN KEY (id_receta) REFERENCES recetas(id_receta)
) ENGINE=InnoDB;

-- DESPACHO
DROP TABLE IF EXISTS despacho;
CREATE TABLE despacho (
    id_despacho INT PRIMARY KEY AUTO_INCREMENT,
    id_medicamento INT NOT NULL,
    id_farmacia INT NOT NULL,
    cantidad INT NOT NULL,
    fecha DATETIME NOT NULL,
    firma_digital VARCHAR(500) NOT NULL,

    FOREIGN KEY (id_medicamento) REFERENCES medicamentos(id_medicamento),
    FOREIGN KEY (id_farmacia) REFERENCES farmacia(id_farmacia)
) ENGINE=InnoDB;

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
    id_usuario INT UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    cedula_profesional VARCHAR(20) UNIQUE NOT NULL,
    rfc VARCHAR(13) UNIQUE NOT NULL,
    telefono VARCHAR(10) NOT NULL,
    llave_publica TEXT NOT NULL,

    -- LLAVE PRIVADA
    salt_kdf VARBINARY(32) NOT NULL,
    privkey_iv VARBINARY(12) NOT NULL,
    privkey_tag VARBINARY(16) NOT NULL,
    privkey_ciphertext TEXT NOT NULL,
    hash_clave_firma VARCHAR(512) NULL, 

    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- FARMACIA
DROP TABLE IF EXISTS farmacia;
CREATE TABLE farmacia (
    id_farmacia INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT UNIQUE,
    razon_social VARCHAR(200) NOT NULL,
    rfc VARCHAR(12) UNIQUE NOT NULL,
    num_licencia_sanitaria VARCHAR(50) UNIQUE NOT NULL,
    nombre_responsable_sanitario VARCHAR(150) NOT NULL,
    telefono VARCHAR(10) NOT NULL,
    llave_publica TEXT NOT NULL,
    
    -- LLAVE PRIVADA
    salt_kdf VARBINARY(32) NOT NULL,
    privkey_iv VARBINARY(12) NOT NULL,
    privkey_tag VARBINARY(16) NOT NULL,
    privkey_ciphertext TEXT NOT NULL,
    hash_clave_firma VARCHAR(512) NULL,

    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- PACIENTES
DROP TABLE IF EXISTS pacientes;
CREATE TABLE pacientes (
    id_paciente INT PRIMARY KEY AUTO_INCREMENT,
    nombre_completo VARCHAR(150) NOT NULL,
    edad INT,
    email VARCHAR(100) UNIQUE
) ENGINE=InnoDB;

-- RECETAS
DROP TABLE IF EXISTS recetas;
CREATE TABLE recetas (
    id_receta INT PRIMARY KEY AUTO_INCREMENT,
    id_medico INT,
    id_paciente INT,
    folio VARCHAR(36) UNIQUE NOT NULL,
    fecha_expedicion DATETIME NOT NULL,
    padecimiento VARCHAR(200) NOT NULL,
    temperatura INT,
    peso INT,
    estatura INT,
    alergias VARCHAR(255),
    firma_digital VARCHAR(500) NOT NULL, 
    estado ENUM('VI','S','VE') NOT NULL, -- Vigente / Surtido / Vencida

    FOREIGN KEY (id_medico) REFERENCES medico(id_medico),
    FOREIGN KEY (id_paciente) REFERENCES pacientes(id_paciente)
) ENGINE=InnoDB;

-- MEDICAMENTOS
DROP TABLE IF EXISTS medicamentos;
CREATE TABLE medicamentos (
    id_medicamento INT PRIMARY KEY AUTO_INCREMENT,
    id_receta INT,
    nombre_medicamento VARCHAR(100) NOT NULL,
    especificaciones VARCHAR(255),
    cantidad INT NOT NULL,

    FOREIGN KEY (id_receta) REFERENCES recetas(id_receta)
) ENGINE=InnoDB;

-- DESPACHO
DROP TABLE IF EXISTS despacho;
CREATE TABLE despacho (
    id_despacho INT PRIMARY KEY AUTO_INCREMENT,
    id_medicamento INT,
    id_farmacia INT,
    cantidad_despachada INT NOT NULL,
    fecha_despacho DATETIME NOT NULL,
    firma_digital VARCHAR(500),

    FOREIGN KEY (id_medicamento) REFERENCES medicamentos(id_medicamento),
    FOREIGN KEY (id_farmacia) REFERENCES farmacia(id_farmacia)
) ENGINE=InnoDB;

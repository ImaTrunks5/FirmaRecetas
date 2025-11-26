CREATE DATABASE IF NOT EXISTS sistema_medico;
USE sistema_medico;

-- USUARIO
DROP TABLE IF EXISTS usuario;
CREATE TABLE usuario (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('M','F','A','P') NOT NULL,              -- Medico / Farmacia / Admin / P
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
DROP TABLE IF EXISTS paciente;
CREATE TABLE paciente (
    id_paciente INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT UNIQUE DEFAULT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    CURP varchar(18) UNIQUE NOT NULL,
    email VARCHAR(100) NOT NULL,
    peso FLOAT NOT NULL,
    estatura FLOAT NOT NULL,
    alergias VARCHAR(255) NOT NULL,

    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE SET NULL
) ENGINE=InnoDB;

-- VINCULO MEDICOS Y PACIENTES
DROP TABLE IF EXISTS vinculo_paciente_medico;
CREATE TABLE vinculo_paciente_medico (
    id_vinculo INT PRIMARY KEY AUTO_INCREMENT,
    id_paciente INT NOT NULL,
    id_medico INT NOT NULL,
    FOREIGN KEY (id_medico) REFERENCES medico(id_medico),
    FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),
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
    FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente)
) ENGINE=InnoDB;

-- CATALOGO MEDICAMENTOS
DROP TABLE IF EXISTS catalogo_medicamentos;
CREATE TABLE catalogo_medicamentos (
    id_producto INT PRIMARY KEY AUTO_INCREMENT,
    nombre_medicamento VARCHAR(150) NOT NULL,
    forma_farmaceutica VARCHAR(100) NOT NULL,
    concentracion VARCHAR(100) NOT NULL,
    presentacion VARCHAR(255) NOT NULL,
    UNIQUE(nombre_medicamento, forma_farmaceutica, concentracion, presentacion)
) ENGINE=InnoDB;

-- MEDICAMENTOS
DROP TABLE IF EXISTS medicamentos;
CREATE TABLE medicamentos (
    id_medicamento INT PRIMARY KEY AUTO_INCREMENT,
    id_receta INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    especificaciones VARCHAR(255) NOT NULL,
    estatus ENUM('S','SP','NS') NOT NULL, -- Surtido / No surtido / Surtido Parcial
    FOREIGN KEY (id_receta) REFERENCES recetas(id_receta),
    FOREIGN KEY (id_producto) REFERENCES catalogo_medicamentos(id_producto)
) ENGINE=InnoDB;

-- INVENTARIO DE MEDICAMENTO
DROP TABLE IF EXISTS inventario_farmacia;
CREATE TABLE inventario_farmacia (
    id_inventario INT PRIMARY KEY AUTO_INCREMENT,
    id_farmacia INT NOT NULL,
    id_producto INT NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    FOREIGN KEY (id_farmacia) REFERENCES farmacia(id_farmacia) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES catalogo_medicamentos(id_producto)
) ENGINE=InnoDB;

-- TICKET
DROP TABLE IF EXISTS ticket;
CREATE TABLE ticket (
    id_ticket INT PRIMARY KEY AUTO_INCREMENT,
    id_farmacia INT NOT NULL,
    folio VARCHAR(36) UNIQUE NOT NULL,
    fecha DATETIME NOT NULL,
    firma_digital VARCHAR(500) NOT NULL,

    FOREIGN KEY (id_farmacia) REFERENCES farmacia(id_farmacia)
) ENGINE=InnoDB;

-- DESPACHO
DROP TABLE IF EXISTS despacho;
CREATE TABLE despacho (
    id_despacho INT PRIMARY KEY AUTO_INCREMENT,
    id_ticket INT NOT NULL,
    id_medicamento INT NOT NULL,
    cantidad INT NOT NULL,
    FOREIGN KEY (id_medicamento) REFERENCES medicamentos(id_medicamento),
    FOREIGN KEY (id_ticket) REFERENCES ticket(id_ticket)
) ENGINE=InnoDB;

INSERT INTO catalogo_medicamentos (nombre_medicamento, forma_farmaceutica, concentracion, presentacion) VALUES
-- ANALGÉSICOS Y ANTIINFLAMATORIOS
('ÁCIDO ACETILSALICÍLICO', 'Tableta', '500 mg', 'Envase con 20 tabletas'),
('ÁCIDO ACETILSALICÍLICO', 'Tableta Soluble', '300 mg', 'Envase con 20 tabletas solubles'),
('IBUPROFENO', 'Tableta/Cápsula', '200 mg', 'Envase con 10 tabletas o cápsulas'),
('IBUPROFENO', 'Tableta/Cápsula', '400 mg', 'Envase con 10 tabletas o cápsulas'),
('IBUPROFENO', 'Tableta/Cápsula', '400 mg', 'Envase con 20 cápsulas'),
('IBUPROFENO', 'Tableta/Cápsula', '600 mg', 'Envase con 10 cápsulas'),
('IBUPROFENO', 'Suspensión Oral', '2 g / 100 mL', 'Envase con 120 mL y medida dosificadora'),
('IBUPROFENO', 'Solución Inyectable', '400 mg/100 mL', 'Caja con 1 frasco'),
('METAMIZOL SÓDICO', 'Comprimido', '500 mg', 'Envase con 10 comprimidos'),
('METAMIZOL SÓDICO', 'Solución Inyectable', '1 g', 'Envase con 3 ampolletas con 2 mL'),
('PARACETAMOL', 'Tableta', '500 mg', 'Envase con 10 tabletas'),
('PARACETAMOL', 'Solución Oral', '100 mg/mL', 'Envase con 15 mL y gotero'),
('PARACETAMOL', 'Supositorio', '300 mg', 'Envase con 3 supositorios'),
('PARACETAMOL', 'Solución Inyectable', '1 g', 'Envase con un frasco con 100 mL'),
('KETOROLACO', 'Solución Inyectable', '30 mg', 'Envase con 3 ampolletas de 1 mL'),
('DEXTROPROPOXIFENO', 'Cápsula', '65 mg', 'Envase con 20 cápsulas'),
('CLONIXINATO DE LISINA', 'Solución Inyectable', '100 mg', 'Envase con 5 ampolletas de 2 mL'),

-- OPIOIDES Y ANALGÉSICOS POTENTES
('BUPRENORFINA', 'Tableta Sublingual', '0.2 mg', 'Envase con 10 tabletas'),
('BUPRENORFINA', 'Solución Inyectable', '0.3 mg', 'Envase con 6 ampolletas de 1 mL'),
('BUPRENORFINA', 'Parche', '20 mg', 'Envase con 4 parches'),
('FENTANILO', 'Parche', '4.2 mg', 'Envase con 5 parches'),
('FENTANILO', 'Solución Inyectable', '0.5 mg', 'Envase con 6 ampolletas de 10 mL'),
('MORFINA', 'Solución Inyectable', '2.5 mg/2.5 mL', 'Envase con 5 ampolletas'),
('MORFINA', 'Tableta Liberación Prolongada', '100 mg', 'Envase con 14 tabletas'),
('MORFINA', 'Tableta', '30 mg', 'Envase con 20 tabletas'),
('OXICODONA', 'Tableta Liberación Prolongada', '20 mg', 'Envase con 30 tabletas'),
('TRAMADOL', 'Solución Inyectable', '100 mg', 'Envase con 5 ampolletas de 2 mL'),
('TRAMADOL', 'Tableta Liberación Prolongada', '150 mg', 'Envase con 10 tabletas'),
('TRAMADOL/PARACETAMOL', 'Tableta', '37.5 mg / 325 mg', 'Envase con 20 tabletas'),

-- ANESTESIA Y SEDACIÓN
('LIDOCAÍNA', 'Solución Inyectable', '1% (500 mg)', 'Envase con 5 frascos ámpula de 50 mL'),
('LIDOCAÍNA', 'Solución Inyectable', '2% (1 g)', 'Envase con 5 frascos ámpula de 50 mL'),
('LIDOCAÍNA', 'Spray', '10 g / 100 mL', 'Envase con 115 mL con atomizador'),
('LIDOCAÍNA/EPINEFRINA', 'Solución Inyectable', '2%', 'Envase con 50 cartuchos dentales'),
('PROPOFOL', 'Emulsión Inyectable', '200 mg', 'Envase con 5 ampolletas de 20 mL'),
('MIDAZOLAM', 'Solución Inyectable', '5 mg', 'Envase con 5 ampolletas de 5 mL'),
('MIDAZOLAM', 'Tableta', '7.5 mg', 'Envase con 30 tabletas'),
('DIAZEPAM', 'Solución Inyectable', '10 mg', 'Envase con 50 ampolletas de 2 mL'),
('KETAMINA', 'Solución Inyectable', '500 mg', 'Envase con un frasco ámpula de 10 mL'),
('SEVOFLURANO', 'Líquido', '250 mL', 'Envase con 250 mL'),

-- CARDIOLOGÍA E HIPERTENSIÓN
('AMLODIPINO', 'Tableta', '5 mg', 'Envase con 10 tabletas'),
('CAPTOPRIL', 'Tableta', '25 mg', 'Envase con 30 tabletas'),
('ENALAPRIL', 'Tableta', '10 mg', 'Envase con 30 tabletas'),
('LOSARTÁN', 'Gragea', '50 mg', 'Envase con 30 grageas'),
('LOSARTÁN/HIDROCLOROTIAZIDA', 'Gragea', '50 mg / 12.5 mg', 'Envase con 30 grageas'),
('TELMISARTÁN', 'Tableta', '40 mg', 'Envase con 30 tabletas'),
('NIFEDIPINO', 'Cápsula', '10 mg', 'Envase con 20 cápsulas'),
('NIFEDIPINO', 'Comprimido Liberación Prolongada', '30 mg', 'Envase con 30 comprimidos'),
('METOPROLOL', 'Tableta', '100 mg', 'Envase con 20 tabletas'),
('DIGOXINA', 'Tableta', '0.25 mg', 'Envase con 20 tabletas'),
('DIGOXINA', 'Solución Inyectable', '0.5 mg', 'Envase con 6 ampolletas de 2 mL'),
('ISOSORBIDA', 'Tableta Sublingual', '5 mg', 'Envase con 20 tabletas'),
('EPINEFRINA', 'Solución Inyectable', '1 mg (1:1000)', 'Envase con 50 ampolletas'),
('NOREPINEFRINA', 'Solución Inyectable', '4 mg', 'Envase con 50 ampolletas de 4 mL'),
('DOPAMINA', 'Solución Inyectable', '200 mg', 'Envase con 5 ampolletas de 5 mL'),
('DOBUTAMINA', 'Solución Inyectable', '250 mg', 'Envase con 5 ampolletas de 5 mL'),
('ATORVASTATINA', 'Tableta', '20 mg', 'Envase con 30 tabletas'),
('PRAVASTATINA', 'Tableta', '10 mg', 'Envase con 30 tabletas'),

-- ENDOCRINOLOGÍA Y METABOLISMO
('METFORMINA', 'Tableta', '850 mg', 'Envase con 30 tabletas'),
('GLIBENCLAMIDA', 'Tableta', '5 mg', 'Envase con 50 tabletas'),
('INSULINA GLARGINA', 'Solución Inyectable', '100 UI/mL', 'Envase con un frasco ámpula con 10 mL'),
('INSULINA LISPRO', 'Solución Inyectable', '100 UI/mL', 'Envase con un frasco ámpula con 10 mL'),
('INSULINA HUMANA (NPH)', 'Suspensión Inyectable', '100 UI/mL', 'Envase con un frasco ámpula con 10 mL'),
('INSULINA HUMANA (RÁPIDA)', 'Solución Inyectable', '100 UI/mL', 'Envase con un frasco ámpula con 10 mL'),
('SITAGLIPTINA', 'Comprimido', '100 mg', 'Envase con 28 comprimidos'),
('SITAGLIPTINA/METFORMINA', 'Comprimido', '50 mg / 500 mg', 'Envase con 56 comprimidos'),
('LEVOTIROXINA', 'Tableta', '100 mcg', 'Envase con 100 tabletas'),
('PREDNISONA', 'Tableta', '5 mg', 'Envase con 20 tabletas'),
('PREDNISONA', 'Tableta', '50 mg', 'Envase con 20 tabletas'),
('DEXAMETASONA', 'Tableta', '4 mg', 'Envase con 20 tabletas'),

-- GASTROENTEROLOGÍA
('OMEPRAZOL', 'Cápsula', '20 mg', 'Envase con 14 cápsulas'),
('PANTOPRAZOL', 'Tableta', '40 mg', 'Envase con 14 tabletas'),
('RANITIDINA', 'Solución Inyectable', '50 mg', 'Envase con 5 ampolletas de 2 mL'),
('METOCLOPRAMIDA', 'Solución Inyectable', '10 mg', 'Envase con 6 ampolletas de 2 mL'),
('METOCLOPRAMIDA', 'Tableta', '10 mg', 'Envase con 20 tabletas'),
('BUTILHIOSCINA', 'Gragea', '10 mg', 'Envase con 10 grageas'),
('LOPERAMIDA', 'Tableta', '2 mg', 'Envase con 12 tabletas'),
('SENÓSIDOS A-B', 'Tableta', '8.6 mg', 'Envase con 20 tabletas'),
('ALUMINIO Y MAGNESIO', 'Suspensión Oral', '3.7 g / 4.0 g', 'Envase con 240 mL'),

-- ANTIBIÓTICOS E INFECCIOSAS
('AMOXICILINA', 'Cápsula', '500 mg', 'Envase con 12 cápsulas'),
('AMOXICILINA', 'Suspensión Oral', '500 mg / 5 mL', 'Envase para 75 mL'),
('AMOXICILINA/ÁCIDO CLAVULÁNICO', 'Tableta', '875 mg / 125 mg', 'Envase con 10 tabletas'),
('AMPICILINA', 'Tableta', '500 mg', 'Envase con 20 tabletas'),
('CEFTRIAXONA', 'Solución Inyectable', '1 g', 'Envase con un frasco ámpula y diluyente'),
('CIPROFLOXACINO', 'Tableta', '250 mg', 'Envase con 8 tabletas'),
('CLINDAMICINA', 'Cápsula', '300 mg', 'Envase con 16 cápsulas'),
('CLINDAMICINA', 'Solución Inyectable', '300 mg', 'Envase con una ampolleta de 2 mL'),
('DICLOXACILINA', 'Cápsula', '500 mg', 'Envase con 20 cápsulas'),
('DOXICICLINA', 'Cápsula', '100 mg', 'Envase con 10 cápsulas'),
('ERITROMICINA', 'Cápsula', '500 mg', 'Envase con 20 cápsulas'),
('GENTAMICINA', 'Solución Inyectable', '80 mg', 'Envase con una ampolleta de 2 mL'),
('METRONIDAZOL', 'Tableta', '500 mg', 'Envase con 30 tabletas'),
('METRONIDAZOL', 'Suspensión Oral', '250 mg / 5 mL', 'Envase con 120 mL'),
('TRIMETOPRIMA/SULFAMETOXAZOL', 'Tableta', '80 mg / 400 mg', 'Envase con 20 tabletas'),
('FLUCONAZOL', 'Cápsula', '100 mg', 'Envase con 10 cápsulas'),
('NISTATINA', 'Suspensión Oral', '2,400,000 UI', 'Envase con 24 mL'),
('ALBENDAZOL', 'Tableta', '200 mg', 'Envase con 2 tabletas'),
('ALBENDAZOL', 'Suspensión Oral', '400 mg', 'Envase con 20 mL'),
('IVERMECTINA', 'Tableta', '6 mg', 'Envase con 2 tabletas'),

-- DERMATOLOGÍA
('MICONAZOL', 'Crema', '20 mg/g', 'Envase con 20 g'),
('HIDROCORTISONA', 'Crema', '1 mg/g', 'Envase con 15 g'),
('BETAMETASONA', 'Ungüento', '50 mg/100 g', 'Envase con 30 g'),
('SULFADIAZINA DE PLATA', 'Crema', '1 g/100 g', 'Envase con 375 g'),
('PERMETRINA', 'Solución', '1 g/100 mL', 'Envase con 110 mL'),
('ÓXIDO DE ZINC', 'Pasta', '25 g/100 g', 'Envase con 30 g'),
('CALCIPOTRIOL/BETAMETASONA', 'Ungüento', '5 mg / 50 mg', 'Envase con 30 g'),

-- ALERGIAS Y RESPIRATORIO
('LORATADINA', 'Tableta', '10 mg', 'Envase con 20 tabletas'),
('LORATADINA', 'Jarabe', '100 mg/100 mL', 'Envase con 60 mL'),
('CLORFENAMINA', 'Tableta', '4 mg', 'Envase con 20 tabletas'),
('CLORFENAMINA', 'Solución Inyectable', '10 mg', 'Envase con 5 ampolletas de 1 mL'),
('SALBUTAMOL (No listado explícito pero común, agrego por si acaso)', 'Aerosol', '100 mcg', 'Envase con 200 dosis');


INSERT IGNORE INTO catalogo_medicamentos (nombre_medicamento, forma_farmaceutica, concentracion, presentacion) VALUES
-- GASTROENTEROLOGÍA Y METABOLISMO
('ACEITE DE RICINO', 'Solución', 'Aceite de ricino', 'Envase con 70 mL'),
('ACEITE MINERAL', 'Solución', 'Aceite mineral', 'Envase con 265 mL'),
('ALUMINIO (HIDRÓXIDO)', 'Tableta', '200 mg', 'Envase con 50 tabletas'),
('ALUMINIO (HIDRÓXIDO)', 'Suspensión Oral', '7 g / 100 mL', 'Envase con 240 mL y dosificador'),
('ALUMINIO Y MAGNESIO', 'Tableta Masticable', '200 mg / 200 mg', 'Envase con 50 tabletas masticables'),
('ALUMINIO Y MAGNESIO', 'Suspensión Oral', '3.7 g / 4.0 g en 100 mL', 'Envase con 240 mL y dosificador'),
('ALVERINA / SIMETICONA', 'Cápsula', '60 mg / 300 mg', 'Caja con 20 cápsulas'),
('ALVERINA / SIMETICONA', 'Cápsula', '60 mg / 300 mg', 'Caja con 40 cápsulas'),
('BISMUTO (SUBSALICILATO)', 'Suspensión Oral', '1.75 g / 100 mL', 'Envase con 240 mL'),
('BUTILHIOSCINA', 'Gragea o Tableta', '10 mg', 'Envase con 10 grageas o tabletas'),
('BUTILHIOSCINA', 'Solución Inyectable', '20 mg', 'Envase con 3 ampolletas de 1 mL'),
('BUTILHIOSCINA / METAMIZOL', 'Gragea', '10 mg / 250 mg', 'Envase con 36 grageas'),
('BUTILHIOSCINA / METAMIZOL', 'Solución Inyectable', '20 mg / 2.5 g', 'Envase con 5 ampolletas de 5 mL'),
('CINITAPRIDA', 'Comprimido', '1 mg', 'Envase con 25 comprimidos'),
('CINITAPRIDA', 'Granulado', '1 mg', 'Envase con 30 sobres'),
('CINITAPRIDA', 'Solución Oral', '20 mg / 100 mL', 'Envase con 120 mL y cucharita'),
('CISAPRIDA', 'Suspensión Oral', '100 mg / 100 mL', 'Envase con 60 mL y dosificador'),
('CISAPRIDA', 'Tableta', '5 mg', 'Envase con 30 tabletas'),
('CISAPRIDA', 'Tableta', '10 mg', 'Envase con 30 tabletas'),
('DIOSMINA / HESPERIDINA', 'Tableta', '900 mg / 100 mg', 'Envase con 30 tabletas'),
('DIOSMECTITA', 'Polvo', '3 g', 'Envase con 10 sobres'),
('FOSFATO Y CITRATO DE SODIO', 'Solución (Enema)', '12 g / 10 g en 100 mL', 'Envase con 133 mL y cánula rectal'),
('GLICEROL', 'Supositorio', '2.632 g (Adulto)', 'Envase con 6 supositorios'),
('GLICEROL', 'Supositorio', '1.380 g (Infantil)', 'Envase con 20 supositorios'),
('LIDOCAÍNA / HIDROCORTISONA', 'Ungüento', '5 g / 0.25 g en 100 g', 'Envase con 20 g y aplicador'),
('LIDOCAÍNA / HIDROCORTISONA', 'Supositorio', '60 mg / 5 mg', 'Envase con 6 supositorios'),
('LOPERAMIDA', 'Tableta', '2 mg', 'Envase con 12 tabletas'),
('MAGNESIO (HIDRÓXIDO)', 'Suspensión Oral', '8.5 g / 100 mL', 'Envase con 120 mL'),
('METOCLOPRAMIDA', 'Solución Inyectable', '10 mg', 'Envase con 6 ampolletas de 2 mL'),
('METOCLOPRAMIDA', 'Tableta', '10 mg', 'Envase con 20 tabletas'),
('METOCLOPRAMIDA', 'Solución', '4 mg / mL', 'Envase frasco gotero con 20 mL'),
('PLÁNTAGO OVATA / SENÓSIDOS', 'Granulado', '54.2 g / 12.4 g en 100 g', 'Envase con 100 g'),
('PLÁNTAGO PSYLLIUM', 'Polvo', '49.7 g / 100 g', 'Envase con 400 g'),
('RANITIDINA', 'Gragea o Tableta', '150 mg', 'Envase con 20 grageas o tabletas'),
('RANITIDINA', 'Jarabe', '150 mg / 10 mL', 'Envase con 200 mL'),
('RANITIDINA', 'Solución Inyectable', '50 mg', 'Envase con 5 ampolletas de 2 mL'),
('RANITIDINA', 'Solución Inyectable', '50 mg', 'Envase con 5 ampolletas de 5 mL'),
('SENÓSIDOS A-B', 'Solución Oral', '200 mg / 100 mL', 'Envase con 75 mL'),
('SENÓSIDOS A-B', 'Tableta', '8.6 mg', 'Envase con 20 tabletas'),
('ÁCIDO URSODEOXICÓLICO', 'Cápsula', '250 mg', 'Envase con 50 cápsulas'),
('ÁCIDO URSODEOXICÓLICO', 'Cápsula', '250 mg', 'Envase con 60 cápsulas'),
('ÁCIDO URSODEOXICÓLICO', 'Tableta', '500 mg', 'Envase con 30 tabletas'),
('BOCEPREVIR', 'Cápsula', '200 mg', 'Envase con cuatro cajas con 84 cápsulas'),
('BUDESONIDA', 'Cápsula', '3 mg', 'Envase con 30 cápsulas'),
('DEXLANSOPRAZOL', 'Cápsula Liberación Retardada', '60 mg', 'Envase con 14 cápsulas'),
('DEXLANSOPRAZOL', 'Cápsula Liberación Retardada', '60 mg', 'Envase con 28 cápsulas'),
('ESOMEPRAZOL', 'Tableta', '40 mg', 'Envase con 14 tabletas'),
('GOLIMUMAB', 'Solución Inyectable', '100 mg', 'Pluma precargada con 1 mL'),
('LACTULOSA', 'Jarabe', '66.7 g / 100 mL', 'Envase con 120 mL'),
('LACTULOSA', 'Jarabe', '66.7 g / 100 mL', 'Envase con 240 mL'),
('LACTULOSA', 'Polvo', '5 g', 'Envase con 15 sobres'),
('L-ORNITINA-L-ASPARTATO', 'Granulado', '3 g', 'Envase con 10 sobres'),
('L-ORNITINA-L-ASPARTATO', 'Granulado', '3 g', 'Envase con 30 sobres'),
('L-ORNITINA-L-ASPARTATO', 'Solución Inyectable', '5 g', 'Envase con 5 ampolletas de 10 mL'),
('LIDOCAÍNA', 'Gel', '20 mg / mL', 'Envase con 10 mL'),
('LIDOCAÍNA', 'Gel', '20 mg / mL', 'Envase con 20 mL'),
('LIDOCAÍNA', 'Gel', '20 mg / mL', 'Envase con 30 mL'),
('MESALAZINA', 'Suspensión Rectal (Enema)', '6.667 g / 100 mL', 'Envase con 7 enemas de 60 mL'),
('MESALAZINA', 'Supositorio', '1 g', 'Envase con 14 supositorios'),
('MESALAZINA', 'Supositorio', '1 g', 'Envase con 28 supositorios'),
('MESALAZINA', 'Supositorio', '250 mg', 'Envase con 30 supositorios'),
('MESALAZINA', 'Tableta/Gragea Lib. Prolongada', '500 mg', 'Envase con 30 tabletas'),
('MESALAZINA', 'Tableta/Gragea Lib. Prolongada', '500 mg', 'Envase con 40 tabletas'),
('MESALAZINA', 'Tableta/Gragea Lib. Prolongada', '500 mg', 'Envase con 50 tabletas'),
('MESALAZINA', 'Tableta/Gragea Lib. Prolongada', '500 mg', 'Envase con 60 tabletas'),
('MESALAZINA', 'Tableta/Gragea Lib. Prolongada', '500 mg', 'Envase con 100 tabletas'),
('MISOPROSTOL', 'Óvulo Lib. Prolongada', '200 µg', 'Envase con 1 óvulo'),
('MISOPROSTOL', 'Tableta', '200 µg', 'Envase con 28 tabletas'),
('OCTREOTIDA', 'Suspensión Inyectable', '20 mg', 'Frasco ámpula y diluyente'),
('OCTREOTIDA', 'Solución Inyectable', '1 mg', 'Frasco ámpula con 5 mL'),
('OMEPRAZOL / PANTOPRAZOL', 'Solución Inyectable', '40 mg', 'Frasco ámpula y diluyente de 10 mL'),
('PANCREATINA', 'Cápsula', '300 mg', 'Envase con 30 cápsulas'),
('PANCREATINA', 'Cápsula', '300 mg', 'Envase con 50 cápsulas'),
('PANCREATINA', 'Cápsula', '150 mg', 'Envase con 50 cápsulas'),
('PANTOPRAZOL / OMEPRAZOL', 'Tableta/Cápsula', '40 mg / 20 mg', 'Envase con 7 tabletas/cápsulas'),
('PANTOPRAZOL / OMEPRAZOL', 'Tableta/Cápsula', '40 mg / 20 mg', 'Envase con 14 tabletas/cápsulas'),
('PANTOPRAZOL / OMEPRAZOL', 'Tableta/Cápsula', '40 mg / 20 mg', 'Envase con 28 tabletas/cápsulas'),
('PEGINTERFERÓN ALFA-2B', 'Solución Inyectable', '80 µg', 'Pluma precargada'),
('PEGINTERFERÓN ALFA-2B', 'Solución Inyectable', '120 µg', 'Pluma precargada'),
('PEGINTERFERÓN ALFA-2A', 'Solución Inyectable', '180 µg', 'Frasco ámpula o jeringa'),
('PINAVERIO (BROMURO)', 'Tableta', '100 mg', 'Envase con 14 tabletas'),
('PINAVERIO (BROMURO)', 'Tableta', '100 mg', 'Envase con 28 tabletas'),
('POLIDOCANOL', 'Solución Inyectable', '30 mg / mL', 'Envase con 30 mL'),
('POLIETILENGLICOL 3350', 'Polvo', '105 g', 'Envase con 4 sobres'),
('RACECADOTRILO', 'Granulado Oral', '10 mg', 'Envase con 18 sobres'),
('RACECADOTRILO', 'Granulado Oral', '30 mg', 'Envase con 18 sobres'),
('COLESTIRAMINA (RESINA)', 'Polvo', '4 g', 'Envase con 50 sobres'),
('RISANKIZUMAB', 'Solución Inyectable', '600 mg', 'Frasco ámpula con 10 mL'),
('RISANKIZUMAB', 'Solución Inyectable', '360 mg', 'Cartucho prellenado con 2.4 mL'),
('SOMATOSTATINA', 'Solución Inyectable', '3.0 mg', 'Envase con una ampolleta'),
('SUCRALFATO', 'Tableta', '1 g', 'Envase con 40 tabletas'),
('SULFASALAZINA', 'Tableta Capa Entérica', '500 mg', 'Envase con 60 tabletas'),
('TEGASEROD', 'Comprimido', '6 mg', 'Envase con 10 comprimidos'),
('TERLIPRESINA', 'Solución Inyectable', '1 mg', 'Envase con frasco ámpula y diluyente'),
('TIETILPERAZINA', 'Supositorio', '6.5 mg', 'Envase con 6 supositorios'),
('VEDOLIZUMAB', 'Solución Inyectable', '300 mg', 'Frasco ámpula con liofilizado'),

-- VARIANTE ESOMEPRAZOL GRANULADO (Múltiples presentaciones)
('ESOMEPRAZOL', 'Granulado', '2.5 mg', 'Caja con 7 sobres'),
('ESOMEPRAZOL', 'Granulado', '2.5 mg', 'Caja con 14 sobres'),
('ESOMEPRAZOL', 'Granulado', '2.5 mg', 'Caja con 28 sobres'),
('ESOMEPRAZOL', 'Granulado', '5 mg', 'Caja con 7 sobres'),
('ESOMEPRAZOL', 'Granulado', '5 mg', 'Caja con 14 sobres'),
('ESOMEPRAZOL', 'Granulado', '5 mg', 'Caja con 28 sobres'),
('ESOMEPRAZOL', 'Granulado', '10 mg', 'Caja con 7 sobres'),
('ESOMEPRAZOL', 'Granulado', '10 mg', 'Caja con 14 sobres'),
('ESOMEPRAZOL', 'Granulado', '10 mg', 'Caja con 28 sobres'),
('ESOMEPRAZOL', 'Granulado', '20 mg', 'Caja con 7 sobres'),
('ESOMEPRAZOL', 'Granulado', '20 mg', 'Caja con 14 sobres'),
('ESOMEPRAZOL', 'Granulado', '20 mg', 'Caja con 28 sobres'),
('ESOMEPRAZOL', 'Granulado', '40 mg', 'Caja con 7 sobres'),
('ESOMEPRAZOL', 'Granulado', '40 mg', 'Caja con 14 sobres'),
('ESOMEPRAZOL', 'Granulado', '40 mg', 'Caja con 28 sobres');


INSERT IGNORE INTO catalogo_medicamentos (nombre_medicamento, forma_farmaceutica, concentracion, presentacion) VALUES

-- ANALGÉSICOS Y ANTIINFLAMATORIOS (Continuación)
('CLORFENAMINA COMPUESTA', 'Tableta', 'Paracetamol 500mg / Cafeína 25mg / Fenilefrina 5mg / Clorfenamina 4mg', 'Envase con 10 tabletas'),
('DIFENIDOL', 'Tableta', '25 mg', 'Envase con 30 tabletas'),
('DIFENIDOL', 'Solución Inyectable', '40 mg', 'Envase con 2 ampolletas de 2 mL'),
('DIMENHIDRINATO', 'Tableta', '50 mg', 'Envase con 24 tabletas'),
('DIMENHIDRINATO', 'Solución Inyectable', '50 mg / mL', 'Envase con una ampolleta con 1 mL'),
('TRAMADOL', 'Tableta Liberación Prolongada', '150 mg', 'Envase con 10 tabletas de liberación prolongada'),
('TRAMADOL', 'Tableta Liberación Prolongada', '150 mg', 'Envase con 30 tabletas de liberación prolongada'),
('TRAMADOL / PARACETAMOL', 'Tableta', '37.5 mg / 325 mg', 'Envase con 20 tabletas'),

-- RESPIRATORIO Y ALERGIAS
('FENILEFRINA', 'Solución Nasal', '2.5 mg / mL', 'Envase con gotero integral con 15 mL'),
('BUDESONIDA', 'Suspensión para Inhalación', '1.280 mg / mL', 'Envase con frasco pulverizador con 6 mL (120 dosis)'),
('CINARIZINA', 'Tableta', '75 mg', 'Envase con 60 tabletas'),
('MOMETASONA', 'Suspensión para Inhalación', '0.050 g / 100 mL', 'Envase nebulizador con 18 mL (140 nebulizaciones)'),
('OXIMETAZOLINA', 'Solución Nasal', '50 mg / 100 mL', 'Envase con gotero integral con 20 mL'),
('OXIMETAZOLINA', 'Solución Nasal', '25 mg / 100 mL', 'Envase con gotero integral con 20 mL'),
('NEOMICINA / POLIMIXINA B / FLUOCINOLONA / LIDOCAÍNA', 'Solución Ótica', 'Varios componentes', 'Envase con gotero integral con 5 mL'),

-- GINECOLOGÍA Y HORMONALES
('DESOGESTREL Y ETINILESTRADIOL', 'Tableta', '0.15 mg / 0.03 mg', 'Envase con 21 tabletas'),
('DESOGESTREL Y ETINILESTRADIOL', 'Tableta', '0.15 mg / 0.03 mg', 'Envase con 28 tabletas'),
('ETONOGESTREL', 'Implante', '68 mg', 'Envase con un implante y aplicador'),
('GESTODENO / ETINILESTRADIOL', 'Parche', '2.10 mg / 0.55 mg', 'Envase con 3 parches'),
('LEVONORGESTREL', 'Gragea', '0.03 mg', 'Envase con 35 grageas'),
('LEVONORGESTREL', 'Comprimido o Tableta', '0.750 mg', 'Envase con 2 comprimidos o tabletas'),
('LEVONORGESTREL', 'Implante', '75 mg', 'Envase con 2 implantes y trócar'),
('LEVONORGESTREL', 'Dispositivo Intrauterino (DIU)', '52 mg', 'Envase con un dispositivo'),
('LEVONORGESTREL', 'Sistema de Liberación (DIU)', '52 mg', 'Envase con un dispositivo de sistema de liberación'),
('LEVONORGESTREL', 'Dispositivo Intrauterino (DIU)', '19.5 mg', 'Envase con un dispositivo intrauterino'),
('LEVONORGESTREL Y ETINILESTRADIOL', 'Gragea', '0.15 mg / 0.03 mg', 'Envase con 21 grageas'),
('LEVONORGESTREL Y ETINILESTRADIOL', 'Gragea', '0.15 mg / 0.03 mg', 'Envase con 28 grageas'),
('MEDROXIPROGESTERONA Y CIPIONATO DE ESTRADIOL', 'Suspensión Inyectable', '25 mg / 5 mg', 'Envase con una ampolleta o jeringa prellenada de 0.5 mL'),
('NORELGESTROMINA / ETINILESTRADIOL', 'Parche', '6.00 mg / 0.60 mg', 'Envase con 3 parches'),
('NORETISTERONA Y ESTRADIOL', 'Solución Inyectable', '50 mg / 5 mg', 'Envase con una ampolleta o jeringa con 1 mL'),
('NORETISTERONA Y ETINILESTRADIOL', 'Tableta o Gragea', '0.400 mg / 0.035 mg', 'Envase con 28 tabletas o grageas'),
('CETRORELIX', 'Solución Inyectable', '0.25 mg', 'Frasco ámpula con liofilizado y jeringa de 1 mL'),
('CETRORELIX', 'Solución Inyectable', '3.0 mg', 'Frasco ámpula con liofilizado y jeringa de 3 mL'),
('FOLITROPINA BETA', 'Solución Inyectable', '50 UI', 'Envase con un frasco ámpula con 0.5 mL'),
('FOLITROPINA BETA', 'Solución Inyectable', '100 UI', 'Envase con un frasco ámpula con 0.5 mL'),
('LINESTRENOL', 'Tableta', '0.50 mg', 'Envase con 28 tabletas'),
('NORETISTERONA', 'Solución Inyectable Oleosa', '200 mg', 'Envase con una ampolleta de 1 mL'),
('PROGESTERONA', 'Gel', '90 mg', 'Envase con 6 aplicadores'),

-- NEUROLOGÍA Y PSIQUIATRÍA
('ALPRAZOLAM', 'Tableta', '2.0 mg', 'Envase con 30 tabletas'),
('ALPRAZOLAM', 'Tableta', '0.25 mg', 'Envase con 30 tabletas'),
('ALPRAZOLAM', 'Tableta', '0.5 mg', 'Envase con 30 tabletas'),
('AMITRIPTILINA', 'Tableta', '25 mg', 'Envase con 20 tabletas'),
('BREXPIPRAZOL', 'Tableta', '0.50 mg', 'Envase con 7 tabletas'),
('BREXPIPRAZOL', 'Tableta', '1.00 mg', 'Envase con 28 tabletas'),
('BREXPIPRAZOL', 'Tableta', '2.00 mg', 'Envase con 28 tabletas'),
('BREXPIPRAZOL', 'Tableta', '3.00 mg', 'Envase con 28 tabletas'),
('BROMAZEPAM', 'Comprimido', '3 mg', 'Envase con 30 comprimidos'),
('DESVENLAFAXINA', 'Tableta', '50 mg', 'Caja con 14 tabletas'),
('DESVENLAFAXINA', 'Tableta', '50 mg', 'Caja con 28 tabletas'),
('DESVENLAFAXINA', 'Tableta', '100 mg', 'Caja con 14 tabletas'),
('DESVENLAFAXINA', 'Tableta', '100 mg', 'Caja con 28 tabletas'),
('DIAZEPAM', 'Tableta', '10 mg', 'Envase con 20 tabletas'),
('DIAZEPAM', 'Solución Inyectable', '10 mg', 'Envase con 50 ampolletas de 2 mL'),
('ESCITALOPRAM', 'Tableta', '10 mg', 'Envase con 14 tabletas'),
('ESCITALOPRAM', 'Tableta', '10 mg', 'Envase con 28 tabletas'),
('ESKETAMINA', 'Solución para Inhalación', '28 mg', 'Caja con 1 vial dispensador nasal'),
('FLUNITRAZEPAM', 'Comprimido', '1 mg', 'Envase con 30 comprimidos'),
('FLUOXETINA', 'Cápsula o Tableta', '20 mg', 'Envase con 14 cápsulas o tabletas'),
('FLUOXETINA', 'Cápsula o Tableta', '20 mg', 'Envase con 28 cápsulas o tabletas'),
('IMIPRAMINA', 'Gragea o Tableta', '25 mg', 'Envase con 20 grageas o tabletas'),
('LORAZEPAM', 'Tableta', '1 mg', 'Envase con 40 tabletas'),
('PAROXETINA', 'Tableta', '20 mg', 'Envase con 10 tabletas'),
('TRIAZOLAM', 'Tableta', '0.125 mg', 'Envase con 20 tabletas'),
('ANFEBUTAMONA / BUPROPIÓN', 'Tableta Liberación Prolongada', '150 mg', 'Envase con 15 tabletas'),
('ANFEBUTAMONA / BUPROPIÓN', 'Tableta Liberación Prolongada', '150 mg', 'Envase con 30 tabletas'),
('ARIPIPRAZOL', 'Tableta', '15 mg', 'Envase con 20 tabletas'),
('ARIPIPRAZOL', 'Tableta', '20 mg', 'Envase con 10 tabletas'),
('ARIPIPRAZOL', 'Tableta', '30 mg', 'Envase con 10 tabletas'),
('CLOZAPINA', 'Comprimido', '100 mg', 'Envase con 30 comprimidos'),
('CLOZAPINA', 'Comprimido', '100 mg', 'Envase con 50 comprimidos'),
('DULOXETINA', 'Cápsula Liberación Retardada', '60 mg', 'Envase con 14 cápsulas'),
('FLUPENTIXOL', 'Solución Inyectable', '20 mg', 'Envase con una ampolleta de 1 mL'),
('FLUPENTIXOL', 'Gragea', '5 mg', 'Envase con 20 grageas'),
('HALOPERIDOL', 'Solución Oral', '2 mg / mL', 'Envase con gotero integral con 15 mL'),
('HALOPERIDOL', 'Solución Oral', '2 mg / mL', 'Envase con gotero integral con 30 mL'),
('HALOPERIDOL', 'Tableta', '5 mg', 'Envase con 20 tabletas'),
('HALOPERIDOL', 'Solución Inyectable', '5 mg', 'Envase con 6 ampolletas'),
('HALOPERIDOL DECANOATO', 'Solución Inyectable', '50 mg', 'Envase con 1 ampolleta'),
('HALOPERIDOL DECANOATO', 'Solución Inyectable', '50 mg', 'Envase con 5 ampolletas'),
('LEVOMEPROMAZINA', 'Solución Inyectable', '25 mg', 'Envase con 10 ampolletas de 1 mL'),
('LEVOMEPROMAZINA', 'Tableta', '25 mg', 'Envase con 20 tabletas'),
('LITIO (CARBONATO)', 'Tableta', '300 mg', 'Envase con 50 tabletas'),
('LITIO (CARBONATO)', 'Comprimido Liberación Prolongada', '300 mg', 'Envase con 100 tabletas'),
('MELATONINA', 'Tableta', '3.0 mg', 'Caja con 40 tabletas'),
('MELATONINA', 'Cápsula', '3.0 mg', 'Caja con 30 cápsulas'),
('MELATONINA', 'Cápsula', '5.0 mg', 'Caja con 30 cápsulas'),
('MIRTAZAPINA', 'Tableta', '30 mg', 'Envase con 30 tabletas'),
('OLANZAPINA', 'Tableta', '5 mg', 'Envase con 14 tabletas'),
('OLANZAPINA', 'Tableta', '5 mg', 'Envase con 28 tabletas'),
('OLANZAPINA', 'Tableta', '10 mg', 'Envase con 14 tabletas'),
('OLANZAPINA', 'Tableta', '10 mg', 'Envase con 28 tabletas'),
('OLANZAPINA', 'Solución Inyectable', '10 mg', 'Envase con un frasco ámpula'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '150 mg', 'Envase con una microjeringa con 1.5 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '100 mg', 'Envase con una microjeringa con 1.0 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '75 mg', 'Envase con una microjeringa con 0.75 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '50 mg', 'Envase con una microjeringa con 0.5 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '525 mg', 'Envase con una jeringa prellenada con 2.625 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '350 mg', 'Envase con una jeringa prellenada con 1.750 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '263 mg', 'Envase con una jeringa prellenada con 1.315 mL'),
('PALIPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '175 mg', 'Envase con una jeringa prellenada con 0.875 mL'),
('QUETIAPINA', 'Tableta', '100 mg', 'Envase con 60 tabletas'),
('QUETIAPINA', 'Tableta Liberación Prolongada', '300 mg', 'Envase con 30 tabletas'),
('QUETIAPINA', 'Tableta Liberación Prolongada', '25 mg', 'Envase con 30 tabletas'),
('REBOXETINA', 'Tableta', '4 mg', 'Envase con 60 tabletas'),
('RISPERIDONA', 'Tableta', '2 mg', 'Envase con 40 tabletas'),
('RISPERIDONA', 'Solución Oral', '1 mg / mL', 'Envase con 60 mL y gotero'),
('RISPERIDONA', 'Suspensión Inyectable Lib. Prolongada', '25 mg', 'Envase con frasco ámpula y jeringa'),
('SERTRALINA', 'Cápsula o Tableta', '50 mg', 'Envase con 14 cápsulas o tabletas'),
('SULPIRIDA', 'Cápsula o Tableta', '50 mg', 'Envase con 50 tabletas'),
('SULPIRIDA', 'Cápsula o Tableta', '200 mg', 'Envase con 20 tabletas'),
('TRIFLUOPERAZINA', 'Gragea o Tableta', '5 mg', 'Envase con 20 grageas o tabletas'),
('TRIFLUOPERAZINA', 'Gragea o Tableta', '5 mg', 'Envase con 30 grageas o tabletas'),
('VENLAFAXINA', 'Cápsula o Gragea Lib. Prolongada', '75 mg', 'Envase con 10 cápsulas o grageas'),
('VORTIOXETINA', 'Tableta Recubierta', '10 mg', 'Envase con 28 tabletas'),
('ZOLPIDEM', 'Tableta', '10 mg', 'Caja con 10 tabletas'),
('ZOLPIDEM', 'Tableta', '10 mg', 'Caja con 30 tabletas'),
('ZIPRASIDONA', 'Cápsula', '40 mg', 'Envase con 28 cápsulas'),
('ZIPRASIDONA', 'Cápsula', '80 mg', 'Envase con 28 cápsulas'),
('ZUCLOPENTIXOL', 'Solución Inyectable', '200 mg', 'Envase con una ampolleta'),
('ZUCLOPENTIXOL', 'Tableta', '25 mg', 'Envase con 20 tabletas'),

-- REUMATOLOGÍA Y DOLOR (Continuación)
('ALOPURINOL', 'Tableta', '100 mg', 'Envase con 20 tabletas'),
('ALOPURINOL', 'Tableta', '100 mg', 'Envase con 50 tabletas'),
('ALOPURINOL', 'Tableta', '100 mg', 'Envase con 60 tabletas'),
('ALOPURINOL', 'Tableta', '300 mg', 'Envase con 20 tabletas'),
('ANIFROLUMAB', 'Solución Inyectable', '300 mg / 2mL', 'Caja con un frasco ámpula'),
('COLCHICINA', 'Tableta', '1 mg', 'Envase con 30 tabletas'),
('DICLOFENACO', 'Cápsula o Gragea Lib. Prolongada', '100 mg', 'Envase con 20 cápsulas o grageas'),
('DICLOFENACO', 'Solución Inyectable', '75 mg', 'Envase con 2 ampolletas con 3 mL'),
('KETOPROFENO', 'Cápsula', '100 mg', 'Envase con 15 cápsulas'),
('MELOXICAM', 'Suspensión Oral', '0.150 g / 100 mL', 'Envase con 40 mL y pipeta'),
('MELOXICAM', 'Tableta', '15 mg', 'Envase con 10 tabletas'),
('METOCARBAMOL', 'Tableta', '400 mg', 'Envase con 30 tabletas'),
('NAPROXENO', 'Tableta', '250 mg', 'Envase con 30 tabletas'),
('NAPROXENO', 'Suspensión Oral', '125 mg / 5 mL', 'Envase con 100 mL'),
('PIROXICAM', 'Cápsula o Tableta', '20 mg', 'Envase con 20 cápsulas o tabletas'),
('SULINDACO', 'Tableta o Gragea', '200 mg', 'Envase con 20 tabletas o grageas'),
('ABATACEPT', 'Solución Inyectable', '250 mg', 'Frasco ámpula con liofilizado y jeringa'),
('ABATACEPT', 'Solución Inyectable', '125 mg', 'Envase con 4 jeringas prellenadas'),
('ACEMETACINA', 'Cápsula', '60 mg', 'Envase con 14 cápsulas'),
('ACEMETACINA', 'Cápsula', '60 mg', 'Envase con 28 cápsulas'),
('ACEMETACINA', 'Cápsula Lib. Prolongada', '90 mg', 'Envase con 14 cápsulas'),
('ACEMETACINA', 'Cápsula Lib. Prolongada', '90 mg', 'Envase con 28 cápsulas'),
('ADALIMUMAB', 'Solución Inyectable', '40 mg', 'Envase con una jeringa prellenada o autoinyector'),
('ADALIMUMAB', 'Solución Inyectable', '80 mg', 'Envase con una pluma precargada'),
('ADALIMUMAB', 'Solución Inyectable', '20 mg', 'Caja con 2 jeringas prellenadas'),
('AUROTIOMALATO SÓDICO', 'Solución Inyectable', '50 mg', 'Envase con una ampolleta de 1 mL'),
('AZATIOPRINA', 'Tableta', '50 mg', 'Envase con 50 tabletas'),
('BARICITINIB', 'Tableta', '2 mg', 'Envase con 28 tabletas'),
('BARICITINIB', 'Tableta', '4 mg', 'Envase con 28 tabletas'),
('BETAMETASONA', 'Solución Inyectable', '4 mg', 'Envase con un frasco ámpula o ampolleta de 1 mL'),
('BETAMETASONA (ACETATO Y FOSFATO)', 'Suspensión Inyectable', '2.71 mg / 3 mg', 'Envase con una ampolleta de 1 mL'),
('BELIMUMAB', 'Solución Inyectable', '120 mg', 'Frasco ámpula con liofilizado'),
('BELIMUMAB', 'Solución Inyectable', '400 mg', 'Frasco ámpula con liofilizado'),
('BELIMUMAB', 'Solución Inyectable', '200 mg', 'Caja con 4 plumas precargadas'),
('CELECOXIB', 'Cápsula', '100 mg', 'Envase con 20 cápsulas'),
('CELECOXIB', 'Cápsula', '200 mg', 'Envase con 10 cápsulas'),
('CERTOLIZUMAB PEGOL', 'Solución Inyectable', '200 mg', 'Envase con 2 jeringas prellenadas de 1 mL'),
('COLÁGENA-POLIVINILPIRROLIDONA', 'Solución Inyectable', '8.33 mg / mL', 'Envase con 1.5 mL'),
('COLÁGENA-POLIVINILPIRROLIDONA', 'Solución Inyectable', '8.33 mg / mL', 'Envase con 4 mL'),
('ETANERCEPT', 'Solución Inyectable', '25 mg', 'Envase con 4 frascos ámpula o jeringas'),
('ETANERCEPT', 'Solución Inyectable', '50 mg', 'Envase con 2 frascos o jeringas'),
('ETORICOXIB', 'Comprimido', '90 mg', 'Envase con 28 comprimidos'),
('GOLIMUMAB', 'Solución Inyectable', '50 mg', 'Envase con una pluma precargada de 0.5 mL'),
('GOLIMUMAB', 'Solución Inyectable', '100 mg', 'Envase con una pluma precargada de 1 mL'),
('HIALURONATO DE SODIO', 'Solución Inyectable', '25 mg', 'Envase con una jeringa prellenada de 2.5 mL'),
('INFLIXIMAB', 'Solución Inyectable', '100 mg', 'Envase con un frasco ámpula con liofilizado'),
('INHIBIDOR DE LA ESTERASA C1 HUMANO', 'Solución Inyectable', '2000 UI', 'Frasco ámpula con liofilizado y diluyente'),
('INHIBIDOR DE LA ESTERASA C1 HUMANO', 'Solución Inyectable', '3000 UI', 'Frasco ámpula con liofilizado y diluyente'),
('LEFLUNOMIDA', 'Comprimido', '20 mg', 'Envase con 30 comprimidos'),
('LEFLUNOMIDA', 'Comprimido', '100 mg', 'Envase con 3 comprimidos'),
('LUBRICANTE VISCOELÁSTICO (ÁCIDO HIALURÓNICO)', 'Solución', '60 mg / 3 mL', 'Jeringa prellenada de 3 mL'),
('ORFENADRINA', 'Solución Inyectable', '60 mg', 'Envase con 6 ampolletas de 2 mL'),
('PROBENECID', 'Tableta', '500 mg', 'Envase con 50 tabletas'),
('SECUKINUMAB', 'Solución Inyectable', '150 mg', 'Envase con dos plumas precargadas'),
('TOCILIZUMAB', 'Solución Inyectable', '80 mg', 'Envase con frasco ámpula de 4 mL'),
('TOCILIZUMAB', 'Solución Inyectable', '200 mg', 'Envase con frasco ámpula de 10 mL'),
('TOCILIZUMAB', 'Solución Inyectable', '400 mg', 'Envase con frasco ámpula de 20 mL'),
('TOCILIZUMAB', 'Solución Inyectable', '162 mg', 'Envase con 4 jeringas prellenadas'),
('TOFACITINIB', 'Tableta', '5 mg', 'Envase con 28 tabletas'),
('TOFACITINIB', 'Tableta', '5 mg', 'Envase con 56 tabletas'),
('UPADACITINIB', 'Tableta', '15 mg', 'Caja con 28 tabletas'),
('UPADACITINIB', 'Tableta', '30 mg', 'Caja con 28 tabletas'),
('UPADACITINIB', 'Tableta', '45 mg', 'Caja con 28 tabletas'),

-- DIÁLISIS Y SOLUCIONES
('AGUA INYECTABLE', 'Solución', '5 mL', 'Envase con 100 ampolletas'),
('AGUA INYECTABLE', 'Solución', '10 mL', 'Envase con 100 ampolletas'),
('CLORURO DE SODIO', 'Solución Inyectable', '0.9%', 'Envase con 250 mL'),
('CLORURO DE SODIO', 'Solución Inyectable', '0.9%', 'Envase con 500 mL'),
('CLORURO DE SODIO Y GLUCOSA', 'Solución Inyectable', '0.9% / 5%', 'Envase con 250 mL'),
('CLORURO DE SODIO Y GLUCOSA', 'Solución Inyectable', '0.9% / 5%', 'Envase con 500 mL'),
('ELECTROLITOS ORALES', 'Polvo (Osmolaridad Baja)', 'Glucosa 13.5g / Sales', 'Sobre con 20.5 g'),
('ELECTROLITOS ORALES', 'Solución', 'Glucosa 20g / Sales', 'Envase con 27.9 g'),
('GLUCOSA', 'Solución Inyectable', '5%', 'Envase con 250 mL'),
('GLUCOSA', 'Solución Inyectable', '5%', 'Envase con 500 mL'),
('GLUCOSA', 'Solución Inyectable', '5%', 'Envase con 1000 mL'),
('GLUCOSA', 'Solución Inyectable', '50%', 'Envase con 50 mL'),
('SOLUCIÓN HARTMANN', 'Solución Inyectable', 'Hartmann', 'Envase con 250 mL'),
('SOLUCIÓN HARTMANN', 'Solución Inyectable', 'Hartmann', 'Envase con 500 mL'),
('SOLUCIÓN HARTMANN', 'Solución Inyectable', 'Hartmann', 'Envase con 1000 mL'),
('ALMIDÓN', 'Solución Inyectable', '10%', 'Envase con 250 mL'),
('ALMIDÓN', 'Solución Inyectable', '10%', 'Envase con 500 mL'),
('ALMIDÓN', 'Solución Inyectable', '6%', 'Envase con 250 mL'),
('ALMIDÓN', 'Solución Inyectable', '6%', 'Envase con 500 mL'),
('BICARBONATO DE SODIO', 'Solución Inyectable', '7.5%', 'Envase con 50 ampolletas de 10 mL'),
('BICARBONATO DE SODIO', 'Solución Inyectable', '7.5%', 'Frasco ámpula de 50 mL'),
('CLORURO DE POTASIO', 'Solución Inyectable', '1.49 g (20 mEq)', 'Envase con 50 ampolletas de 10 mL'),
('DEXTRÁN', 'Solución Inyectable', '6%', 'Envase con 250 mL'),
('DEXTRÁN', 'Solución Inyectable', '10%', 'Envase con 500 mL'),
('FOSFATO DE POTASIO', 'Solución Inyectable', '20 mEq', 'Envase con 50 ampolletas de 10 mL'),
('GLUCONATO DE CALCIO', 'Solución Inyectable', '1 g', 'Envase con 50 ampolletas de 10 mL'),
('MAGNESIO (SULFATO)', 'Solución Inyectable', '1 g', 'Envase con 100 ampolletas de 10 mL'),
('MANITOL', 'Solución Inyectable', '20%', 'Envase con 250 mL'),
('POLIGELINA', 'Solución Inyectable', '3.5 g / 100 mL', 'Envase con 500 mL'),
('SEROALBÚMINA HUMANA', 'Solución Inyectable', '10 g', 'Envase con 50 mL'),
('SEROALBÚMINA HUMANA', 'Solución Inyectable', '12.5 g', 'Envase con 50 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución', '1.5% Baja en Magnesio', 'Bolsa de 6000 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución', '2.5% Baja en Magnesio', 'Bolsa de 6000 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución', '4.25% Baja en Magnesio', 'Bolsa de 6000 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución', '1.5%', 'Bolsa de 1000 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución', '1.5%', 'Bolsa de 2000 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución', '4.25%', 'Bolsa de 2000 mL'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución (Doble Bolsa)', '1.5%', 'Bolsa de 2000 mL con sistema integrado'),
('SOLUCIÓN DIÁLISIS PERITONEAL', 'Solución (Doble Bolsa)', '4.25%', 'Bolsa de 2000 mL con sistema integrado'),
('SOLUCIÓN DIÁLISIS CON AMINOÁCIDOS', 'Solución', 'Aminoácidos', 'Bolsas gemelas de 2000 mL'),
('SOLUCIÓN DIÁLISIS CON ICODEXTRINA', 'Solución', '7.5%', 'Bolsa con 2000 mL'),

-- VACUNAS E INMUNOGLOBULINAS
('ANTITOXINA DIFTÉRICA', 'Solución Inyectable', '10,000 UI', 'Frasco ámpula con 10 mL'),
('ANTITOXINA TETÁNICA', 'Solución Inyectable', '10,000 UI', 'Frasco ámpula con 10 mL'),
('FABOTERÁPICO ANTIALACRÁN', 'Solución Inyectable', 'Polivalente', 'Frasco ámpula y diluyente de 5 mL'),
('FABOTERÁPICO ANTIARÁCNIDO', 'Solución Inyectable', 'Polivalente', 'Frasco ámpula y diluyente de 5 mL'),
('FABOTERÁPICO ANTIVIPERINO', 'Solución Inyectable', 'Polivalente', 'Frasco ámpula y diluyente de 10 mL'),
('VACUNA ANTIHEPATITIS A', 'Suspensión Inyectable', '50 U', 'Frasco ámpula 1 mL'),
('VACUNA ANTIINFLUENZA', 'Suspensión Inyectable', 'Varios virus', 'Frasco ámpula 5 mL (10 dosis)'),
('VACUNA ANTIINFLUENZA TETRAVALENTE', 'Suspensión Inyectable', 'Varios virus', 'Frasco ámpula 5 mL (10 dosis)'),
('VACUNA ANTINEUMOCÓCCICA', 'Suspensión Inyectable', '13-Valente', 'Jeringa prellenada 0.5 mL'),
('VACUNA ANTINEUMOCÓCCICA', 'Suspensión Inyectable', '20-Valente', 'Jeringa prellenada 0.5 mL'),
('VACUNA ANTIRRÁBICA', 'Solución Inyectable', '2.5 UI', 'Frasco ámpula y diluyente'),
('VACUNA ANTISARAMPIÓN', 'Suspensión Inyectable', 'Virus atenuados', 'Frasco ámpula 5 mL (10 dosis)'),
('VACUNA BCG', 'Suspensión Inyectable', 'Bacilos atenuados', 'Frasco ámpula para 10 dosis'),
('VACUNA COVID-19 ARNm', 'Suspensión Inyectable', '30 mcg', 'Frasco ámpula 0.3 mL (Monodosis)'),
('VACUNA COVID-19 ARNm', 'Suspensión Inyectable', '30 mcg', 'Frasco multidosis (6 dosis)'),
('VACUNA DPT', 'Suspensión Inyectable', 'Difteria, Tosferina, Tétanos', 'Frasco ámpula 5 mL (10 dosis)'),
('VACUNA VPH', 'Suspensión Inyectable', 'Nonavalente', 'Frasco ámpula o jeringa 0.5 mL'),
('VACUNA ROTAVIRUS', 'Suspensión Oral', 'Virus atenuados', 'Tubo de plástico 1.5 mL'),
('VACUNA SRP (TRIPLE VIRAL)', 'Solución Inyectable', 'Sarampión, Rubéola, Parotiditis', 'Frasco ámpula 1 dosis'),
('INMUNOGLOBULINA ANTIHEPATITIS B', 'Solución Inyectable', '200 UI', 'Ampolleta 1 mL'),
('INMUNOGLOBULINA ANTIRRÁBICA', 'Solución Inyectable', '300 UI', 'Frasco ámpula 2 mL'),
('INMUNOGLOBULINA ANTITETÁNICA', 'Solución Inyectable', '250 UI', 'Frasco ámpula 3 mL'),
('INMUNOGLOBULINA HUMANA NORMAL', 'Solución Inyectable', '5 g', 'Frasco ámpula 50 mL'),
('INMUNOGLOBULINA HUMANA NORMAL', 'Solución Inyectable', '10 g', 'Frasco ámpula 100 mL'),

-- HEMATOLOGÍA Y ONCOLOGÍA
('ACENOCUMAROL', 'Tableta', '4 mg', 'Envase con 30 tabletas'),
('ÁCIDO TRANEXÁMICO', 'Solución Inyectable', '100 mg / mL', 'Caja con 10 viales de 5 mL'),
('ÁCIDO TRANEXÁMICO', 'Solución Inyectable', '500 mg / 5 mL', 'Envase con 5 ampolletas'),
('APIXABÁN', 'Tableta', '2.5 mg', 'Envase con 60 tabletas'),
('APIXABÁN', 'Tableta', '5 mg', 'Envase con 60 tabletas'),
('ENOXAPARINA', 'Solución Inyectable', '20 mg', 'Envase con 2 jeringas de 0.2 mL'),
('ENOXAPARINA', 'Solución Inyectable', '40 mg', 'Envase con 2 jeringas de 0.4 mL'),
('ENOXAPARINA', 'Solución Inyectable', '60 mg', 'Envase con 2 jeringas de 0.6 mL'),
('ENOXAPARINA', 'Solución Inyectable', '80 mg', 'Envase con 2 jeringas de 0.8 mL'),
('FACTOR VIII RECOMBINANTE', 'Solución Inyectable', '250 UI', 'Frasco ámpula y diluyente'),
('FACTOR VIII RECOMBINANTE', 'Solución Inyectable', '500 UI', 'Frasco ámpula y diluyente'),
('FILGRASTIM', 'Solución Inyectable', '300 mcg', 'Envase con 5 frascos o jeringas'),
('HEPARINA', 'Solución Inyectable', '1000 UI / mL', 'Frasco ámpula 10 mL'),
('HEPARINA', 'Solución Inyectable', '5000 UI / mL', 'Frasco ámpula 5 mL'),
('RIVAROXABÁN', 'Comprimido', '10 mg', 'Envase con 30 comprimidos'),
('RIVAROXABÁN', 'Comprimido', '15 mg', 'Envase con 28 comprimidos'),
('RIVAROXABÁN', 'Comprimido', '20 mg', 'Envase con 28 comprimidos'),
('WARFARINA', 'Tableta', '5 mg', 'Envase con 25 tabletas'),
('CAPECITABINA', 'Tableta', '500 mg', 'Envase con 120 tabletas'),
('CICLOFOSFAMIDA', 'Solución Inyectable', '500 mg', 'Frasco ámpula'),
('CISPLATINO', 'Solución Inyectable', '50 mg', 'Frasco ámpula'),
('DOXORUBICINA', 'Solución Inyectable', '50 mg', 'Frasco ámpula'),
('ERITROPOYETINA', 'Solución Inyectable', '4000 UI', 'Envase con 6 frascos'),
('IMATINIB', 'Comprimido', '400 mg', 'Envase con 30 comprimidos'),
('LETROZOL', 'Tableta', '2.5 mg', 'Envase con 30 tabletas'),
('METOTREXATO', 'Tableta', '2.5 mg', 'Envase con 50 tabletas'),
('METOTREXATO', 'Solución Inyectable', '50 mg', 'Frasco ámpula'),
('METOTREXATO', 'Solución Inyectable', '500 mg', 'Frasco ámpula'),
('PACLITAXEL', 'Solución Inyectable', '300 mg', 'Frasco ámpula 50 mL'),
('RITUXIMAB', 'Solución Inyectable', '100 mg', 'Envase con 2 frascos de 10 mL'),
('RITUXIMAB', 'Solución Inyectable', '500 mg', 'Frasco ámpula 50 mL'),
('TAMOXIFENO', 'Tableta', '20 mg', 'Envase con 14 tabletas'),
('TRASTUZUMAB', 'Solución Inyectable', '440 mg', 'Frasco ámpula y diluyente');

INSERT INTO `usuario` (`id_usuario`, `email`, `password`, `rol`, `estatus_cuenta`) VALUES
(1, 'galvan30@live.com.mx', '$2b$12$qw.S11G0ubfjQoZWr7YudupoYMhWmfGt89Slv9YYzwThCWk7i/exu', 'M', 'A'),
(2, 'diegoyaelgomezgalva2@gmail.com', '$2b$12$WZuEvcs7zRreMdCaSK8fVOt1LjsjOZUpkslFFlyaD3lzTWGhoeli.', 'F', 'A');

INSERT INTO `medico` (`id_medico`, `id_usuario`, `nombre_completo`, `cedula_profesional`, `rfc`, `telefono`) VALUES
(1, 1, 'Diego Yael Gómez Galván', '1234567', 'GOGD031209J4A', '5516328166');

INSERT INTO `paciente` (`id_paciente`, `id_usuario`, `nombre_completo`, `fecha_nacimiento`, `CURP`, `email`, `peso`, `estatura`, `alergias`) VALUES
(2, NULL, 'Fernando Sanchez Gómez', '1967-01-30', 'GOSF670130HDFMLNR0', 'galvan30@live.com.mx', 72, 165, 'Frio'),
(3, NULL, 'Leticia Galvan Benitez', '1966-07-07', 'GABL660707MDFLNR09', 'seifgomez@hotmail.com', 54, 163, 'Negadas');

INSERT INTO `farmacia` (`id_farmacia`, `id_usuario`, `razon_social`, `rfc`, `num_licencia_sanitaria`, `nombre_responsable_sanitario`, `telefono`) VALUES
(1, 2, 'Mi farmacia SA de CV', 'FARM126709', '123456', 'Diego Yael Gómez Galvan', '5516328166');

INSERT INTO `llaves` (`id_key`, `id_usuario`, `llave_publica`, `salt_kdf`, `privkey_iv`, `privkey_tag`, `privkey_ciphertext`, `hash_clave_firma`) VALUES
(1, 1, '-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBo/zqCBgwfn8jMdppxIJWy+yTkws\nrtvPz2GxZ58QQKgBsYK1oHkY/blF8bZ2OWiaScabLHylnRaTU/t8Gdx2+Q==\n-----END PUBLIC KEY-----\n', 0x44c0635d2c56c5e95de18cc74be2b3b56e8c7cbe283bb23b2c3242a489b6a7c3, 0x974bc41109fc28f0a3371c4c, 0x4686c59e87ae0fe1743ec84dc6361177, '49f0ba01a7d2a0c4c94fb7be1ed76599df92a66ba523ed7d3d6eba1c032ad74cb54a270c6082d4fb88586d9b59591692321ca4c0a841feade1b70e906d4cc54c21abdb912cc870e8bc00825e056f94ef4f36afd76652ace841b60f7163d58b53161ebd5575a9a356ab320b24af0fa494eb589efa1e4d73612514077f67913d80db65e55a943ce378b4c6292a9366239e0d0e618b3497c559632cebe844b7395c6709f94c5569bbba42f7fcf25c2e10ef622ee76261ebb3bf69b0d1df2bef1457f7aedde6ded8f90a482692790b30a1e536e68ffa904b3b8892fdb6a0370489b9a7fa9e8c72ac9b781e644c55980ac28523', '$argon2id$v=19$m=65536,t=3,p=1$f/fWMGexFreI6TE/n9FfvQ$JckGoBbheoWXskTxoHhh7XBBsE1uOfLYff+vy4PezN0'),
(2, 2, '-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEYrjg2HB1aM7y0tq76ql7xIZezE+4\nJJH+Tylq4MBQuBKs+qU91YlN+NPA3QY4UdqZevLZrgEPSaDeKfjMspRMfw==\n-----END PUBLIC KEY-----\n', 0x3304395aefed24133a1465cbdc742d2ae30e3353567180fe9a1c49efd8a184ab, 0x7dd0213ac2e0c529dbc3f519, 0xc8512121ea8b2cbe529e944fdd9899ab, 'd165c174f47cff41181efcccffdd7768c17cd253dc78ecc2e08ae3e9e7c5aa6b7d8764bd8e896493bb50ff902cc8f2b790c69667aeceeafb6af9622ede487840fa57fba64a8f0204b55c83f5892e29fd10ef056463c260de1f5fb75a5d6626cf63142bdc68a76a5c09822fbdc982a73bed63b5aec9f9ca2624d96f136b030e1289418183f2e67715ccd2bf8c7e54b5664fc090f5ba3d017b4697e8f25355e25d1501a9123fb847ba352317605ae2687bf45a4fe58b87fb577b7ab8031aace77d006bcd8520812b33b38cb0703ea36968f59e3460392bb61bfb2e83b00857256801957c93bb7d7114969a4342cf0012f270', '$argon2id$v=19$m=65536,t=3,p=1$GTDs9B79C4REXRzIf7pODg$U2Igr5G94zBfkhbr5nfYHizM3y6ohyS5qeiLDO5Y0Sw');

INSERT INTO `recetas` (`id_receta`, `id_medico`, `id_paciente`, `folio`, `fecha_expedicion`, `padecimiento`, `temperatura`, `presion`, `oxigenacion`, `firma_digital`, `estado`) VALUES
(3, 1, 2, 'd7b904f9-ade0-439b-bc1e-8f89927e3009', '2025-11-24 01:02:45', 'Infección respiratoria aguda con fiebre y tos productiva.', 38.5, 120, 96, 'MEMCHzZGe+/hF9yxRKKvUut7/rh0BCpOuXZVi9DakhOrhisCIByCir0IkyhN2E6wQv2K/rNmMKeU32cf1CDnPr5sv3bX', 'VI');

INSERT INTO `inventario_farmacia` (`id_inventario`, `id_farmacia`, `id_producto`, `stock`) VALUES
(1, 1, 79, 6),
(2, 1, 11, 5);

INSERT INTO `medicamentos` (`id_medicamento`, `id_receta`, `id_producto`, `cantidad`, `especificaciones`, `estatus`) VALUES
(3, 3, 79, 1, 'Tomar una tableta cada 8 horas por 7 días. No suspender tratamiento.', 'NS'),
(4, 3, 11, 2, 'Tomar una tableta cada 6 horas solo en caso de dolor o fiebre mayor a 38°C.', 'NS');

INSERT INTO `vinculo_paciente_medico` (`id_vinculo`, `id_paciente`, `id_medico`) VALUES
(1, 2, 1),
(2, 3, 1);
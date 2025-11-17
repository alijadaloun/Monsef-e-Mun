-- Enable UUID support if needed (not required for MySQL 8+ using char(36))

-- ===============================
-- USERS & AUTHENTICATION
-- ===============================

CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    first_name VARCHAR(150),
    last_name VARCHAR(150),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);


-- ===============================
-- ROLES + ASSIGNMENTS
-- ===============================

CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id CHAR(36) NOT NULL,
    role_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);


-- ===============================
-- VERIFICATION (email reset & password reset)
-- ===============================

CREATE TABLE verification_codes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id CHAR(36) NOT NULL,
    code VARCHAR(6) NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'email_verification', 'password_reset'
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_vcodes_user ON verification_codes(user_id);


-- ===============================
-- SESSIONS / REFRESH TOKENS
-- ===============================

CREATE TABLE sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id CHAR(36) NOT NULL,
    refresh_token TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_sessions_user ON sessions(user_id);


-- ===============================
-- DOCUMENT TYPES
-- ===============================

CREATE TABLE document_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    requires_approval BOOLEAN DEFAULT TRUE
);


-- ===============================
-- DOCUMENTS
-- ===============================

CREATE TABLE documents (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    document_type_id INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending/reviewing/approved/rejected
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (document_type_id) REFERENCES document_types(id)
);

CREATE INDEX idx_documents_user ON documents(user_id);
CREATE INDEX idx_documents_type ON documents(document_type_id);
CREATE INDEX idx_documents_status ON documents(status);


-- ===============================
-- DOCUMENT STATUS HISTORY
-- ===============================

CREATE TABLE document_status_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_id CHAR(36) NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    changed_by CHAR(36) NOT NULL, -- admin or reviewer
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id),
    FOREIGN KEY (changed_by) REFERENCES users(id)
);

CREATE INDEX idx_dsh_doc ON document_status_history(document_id);


-- ===============================
-- DOCUMENT ATTACHMENTS
-- ===============================

CREATE TABLE document_attachments (
    id CHAR(36) PRIMARY KEY,
    document_id CHAR(36) NOT NULL,
    file_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id)
);

CREATE INDEX idx_doc_attach_doc ON document_attachments(document_id);


-- ===============================
-- SERVICE TYPES (e.g., residence proof, family certificate...)
-- ===============================

CREATE TABLE service_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    requires_documents BOOLEAN DEFAULT TRUE
);


-- ===============================
-- SERVICE REQUESTS
-- ===============================

CREATE TABLE service_requests (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    service_type_id INT NOT NULL,
    status VARCHAR(20) DEFAULT 'submitted', -- submitted/reviewing/approved/rejected
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (service_type_id) REFERENCES service_types(id)
);

CREATE INDEX idx_sr_user ON service_requests(user_id);
CREATE INDEX idx_sr_service ON service_requests(service_type_id);
CREATE INDEX idx_sr_status ON service_requests(status);


-- ===============================
-- LINK SERVICE REQUEST <-> DOCUMENTS
-- ===============================

CREATE TABLE service_request_documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    service_request_id CHAR(36) NOT NULL,
    document_id CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_request_id) REFERENCES service_requests(id),
    FOREIGN KEY (document_id) REFERENCES documents(id)
);

CREATE INDEX idx_srd_sr ON service_request_documents(service_request_id);
CREATE INDEX idx_srd_doc ON service_request_documents(document_id);


-- ===============================
-- NOTIFICATIONS
-- ===============================

CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id CHAR(36) NOT NULL,
    title VARCHAR(255),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_notifications_user ON notifications(user_id);


-- ===============================
-- ACTIVITY LOGS
-- ===============================

CREATE TABLE activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id CHAR(36),
    action VARCHAR(200) NOT NULL,
    ip_address VARCHAR(45),
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- =========================================
-- ROLES
-- =========================================
INSERT INTO roles (id, name) VALUES
(1, 'citizen'),
(2, 'admin');

-- =========================================
-- USERS (20 Lebanese Users)
-- =========================================
INSERT INTO users (id, first_name, last_name, email, phone, password_hash, is_active, is_email_verified) VALUES
(1, 'Ali', 'Jad El Aoun', 'ali.jad@example.com', '03651234', 'hashed_pass', 1, 1),
(2, 'Maya', 'Hammoud', 'maya.h@example.com', '70881234', 'hashed_pass', 1, 1),
(3, 'Karim', 'Saade', 'karim.s@example.com', '71651234', 'hashed_pass', 1, 0),
(4, 'Rita', 'Bou Khalil', 'rita.bk@example.com', '76991234', 'hashed_pass', 1, 1),
(5, 'Hassan', 'Nasser', 'h.nasser@example.com', '71441234', 'hashed_pass', 1, 1),
(6, 'George', 'Haddad', 'george.h@example.com', '70223451', 'hashed_pass', 1, 1),
(7, 'Nancy', 'Rahme', 'nancy.r@example.com', '76884521', 'hashed_pass', 1, 0),
(8, 'Ahmad', 'Sabbagh', 'ahmad.s@example.com', '76551234', 'hashed_pass', 1, 1),
(9, 'Layal', 'Chami', 'layal.c@example.com', '70993421', 'hashed_pass', 1, 1),
(10,'Rami', 'Azar', 'rami.a@example.com', '81651234', 'hashed_pass', 1, 1),
(11,'Samer', 'Atwi', 'samer.admin@example.com', '70123456', 'hashed_pass', 1, 1),
(12,'Nour', 'El Hajj', 'nour.admin@example.com', '76123478', 'hashed_pass', 1, 1),
(13,'Elie', 'Nassar', 'elie.n@example.com', '78651234', 'hashed_pass', 1, 1),
(14,'Dania', 'Fawaz', 'dania.f@example.com', '70991234', 'hashed_pass', 1, 1),
(15,'Mohamad', 'Daher', 'm.daher@example.com', '71002211', 'hashed_pass', 1, 1),
(16,'Sara', 'Mansour', 'sara.m@example.com', '76662211', 'hashed_pass', 1, 0),
(17,'Jad', 'Hoteit', 'jad.h@example.com', '76889911', 'hashed_pass', 1, 1),
(18,'Salim', 'Harb', 'salim.h@example.com', '70558811', 'hashed_pass', 1, 1),
(19,'Wissam', 'Barakat', 'wissam.b@example.com', '03112233', 'hashed_pass', 1, 1),
(20,'Yara', 'Moukaddam', 'yara.m@example.com', '71123478', 'hashed_pass', 1, 1);

-- =========================================
-- USER ROLES
-- =========================================
INSERT INTO user_roles (user_id, role_id) VALUES
(1,1),(2,1),(3,1),(4,1),(5,1),
(6,1),(7,1),(8,1),(9,1),(10,1),
(13,1),(14,1),(15,1),(16,1),(17,1),
(18,1),(19,1),(20,1);

INSERT INTO user_roles (user_id, role_id) VALUES
(11,2),
(12,2);

-- =========================================
-- DOCUMENT TYPES
-- =========================================
INSERT INTO document_types (id, name, description) VALUES
(1, 'ID Card', 'Lebanese national ID'),
(2, 'Family Civil Extract', 'Kharej Kayd'),
(3, 'Birth Certificate', 'Issued by Nufous'),
(4, 'Residency Document', 'Proof of residence'),
(5, 'Property Ownership Paper', 'Sanad Malkeya');

-- =========================================
-- DOCUMENTS
-- =========================================
INSERT INTO documents (id, user_id, document_type_id, status) VALUES
(1, 1, 1, 'approved'),
(2, 2, 2, 'pending'),
(3, 3, 1, 'reviewing'),
(4, 4, 3, 'approved'),
(5, 5, 4, 'rejected'),
(6, 8, 1, 'pending'),
(7, 9, 1, 'pending'),
(8, 13, 2, 'approved');

-- =========================================
-- DOCUMENT STATUS HISTORY
-- =========================================
INSERT INTO document_status_history (id, document_id, old_status, new_status, changed_by, reason) VALUES
(1,1,'pending','approved',11,'Verified by admin'),
(2,3,'pending','reviewing',12,'Checking details'),
(3,5,'reviewing','rejected',11,'Document expired'),
(4,8,'pending','approved',12,'All information correct');

-- =========================================
-- DOCUMENT ATTACHMENTS
-- =========================================
INSERT INTO document_attachments (id, document_id, file_url) VALUES
(1,1,'/uploads/u1/id.jpg'),
(2,2,'/uploads/u2/family_extract.pdf'),
(3,3,'/uploads/u3/id.jpg'),
(4,4,'/uploads/u4/birth_cert.jpg'),
(5,5,'/uploads/u5/residency.pdf');

-- =========================================
-- SERVICE TYPES
-- =========================================
INSERT INTO service_types (id, name, description) VALUES
(1, 'Proof of Residence', 'Document confirming residence'),
(2, 'Family Record Copy', 'Kharej Kayd family'),
(3, 'Birth Certificate Request', 'Civil registry birth request'),
(4, 'Property Certificate', 'Official property statement'),
(5, 'Marriage Certificate', 'Marriage documentation');

-- =========================================
-- SERVICE REQUESTS
-- =========================================
INSERT INTO service_requests (id, user_id, service_type_id, status, notes) VALUES
(1, 1, 1, 'submitted','For university application'),
(2, 2, 2, 'reviewing','Urgent Kharej Kayd'),
(3, 3, 1, 'approved','Admin approved'),
(4, 4, 3, 'rejected','Missing required file'),
(5, 8, 4, 'submitted','Needed for bank loan');

-- =========================================
-- SERVICE REQUEST DOCUMENT LINKS
-- =========================================
INSERT INTO service_request_documents (id, service_request_id, document_id) VALUES
(1,1,1),
(2,2,2),
(3,3,3),
(4,4,4),
(5,5,6);

-- =========================================
-- VERIFICATION CODES
-- =========================================
INSERT INTO verification_codes (id, user_id, code, type, expires_at) VALUES
(1,3,'582911','email_verification','2025-12-31'),
(2,7,'993002','email_verification','2025-12-31'),
(3,16,'441220','password_reset','2025-12-10');

-- =========================================
-- SESSIONS
-- =========================================
INSERT INTO sessions (id, user_id, refresh_token, expires_at) VALUES
(1,1,'token1','2026-01-01'),
(2,2,'token2','2026-01-01'),
(3,11,'admin_token','2026-01-01');

-- =========================================
-- NOTIFICATIONS
-- =========================================
INSERT INTO notifications (id, user_id, title, message) VALUES
(1,1,'Request Submitted','Your service request was submitted.'),
(2,3,'Request Approved','Your residence proof is ready.'),
(3,4,'Request Rejected','Upload missing birth certificate.'),
(4,2,'Document Under Review','Family extract is being reviewed.');

-- =========================================
-- ACTIVITY LOGS
-- =========================================
INSERT INTO activity_logs (id, user_id, action, ip_address, metadata) VALUES
(1,11,'Approved document','192.168.1.12','{\"doc\":1}'),
(2,12,'Rejected request','192.168.1.44','{\"service_request\":4}'),
(3,11,'Added document type','192.168.1.50','{\"doc_type\":\"Residency\"}');

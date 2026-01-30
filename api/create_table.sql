-- Script SQL pour créer la table des abonnés newsletter
-- À exécuter dans phpMyAdmin ou via la console MySQL de Hostinger

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    brevo_synced TINYINT(1) DEFAULT 0,
    brevo_synced_at DATETIME NULL,
    brevo_error TEXT NULL,
    INDEX idx_email (email),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

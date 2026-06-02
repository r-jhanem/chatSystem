<?php
$host = 'localhost';
$user = 'root';
$password = '';
$dbname = 'websocket_api';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $user, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Hash password "password" using bcrypt (Laravel default)
    $hashedPassword = password_hash('password', PASSWORD_BCRYPT);
    
    echo "Seeding users...\n";
    
    // Insert user 1
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE email=email");
    $stmt->execute(['user 1', 'user1@mail.com', $hashedPassword]);
    
    // Insert user 2
    $stmt->execute(['user 2', 'user2@mail.com', $hashedPassword]);
    
    echo "Users seeded successfully.\n";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

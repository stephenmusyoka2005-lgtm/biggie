<?php
$host = 'localhost';
$db   = 'chills_hub';
$user = 'chills_user'; // safer than root
$pass = 'StrongPassword123!';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
  PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
  PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
  $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
  throw new \PDOException($e->getMessage(), (int)$e->getCode());
}

// Input sanitization helpers
function sanitize_string($str) {
  return htmlspecialchars(trim($str), ENT_QUOTES, 'UTF-8');
}

function validate_int($val) {
  return filter_var($val, FILTER_VALIDATE_INT);
}
?>


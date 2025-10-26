<?php
require 'db.php';
require 'sanitize.php';

$data = json_decode(file_get_contents("php://input"), true);
$username = sanitize_string($data['username']);
$password = $data['password'];

if (!$username || !$password) {
  http_response_code(400);
  echo json_encode(["error" => "Missing credentials"]);
  exit;
}

if ($data['action'] === 'signup') {
  $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
  $stmt->execute([$username]);
  if ($stmt->fetch()) {
    echo json_encode(["error" => "Username already exists"]);
    exit;
  }

  $hashed = password_hash($password, PASSWORD_DEFAULT);
  $insert = $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
  $insert->execute([$username, $hashed]);
  echo json_encode(["status" => "created"]);
} elseif ($data['action'] === 'login') {
  $stmt = $pdo->prepare("SELECT id, password FROM users WHERE username = ?");
  $stmt->execute([$username]);
  $user = $stmt->fetch();

  if ($user && password_verify($password, $user['password'])) {
    echo json_encode(["status" => "logged_in", "user_id" => $user['id']]);
  } else {
    echo json_encode(["error" => "Invalid credentials"]);
  }
}
?>

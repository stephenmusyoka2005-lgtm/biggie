<?php
require 'db.php';
require 'sanitize.php';

$data = json_decode(file_get_contents("php://input"), true);

// Sanitize input
$username = sanitize_string($data['username']);
$imdb_id = sanitize_string($data['imdb_id']);

if (!$username || !$imdb_id) {
  http_response_code(400);
  echo json_encode(["error" => "Invalid input"]);
  exit;
}

// Get user ID from username
$stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user) {
  http_response_code(404);
  echo json_encode(["error" => "User not found"]);
  exit;
}

$user_id = $user['id'];

// Get movie ID from imdb_id
$stmt = $pdo->prepare("SELECT id FROM movies WHERE imdb_id = ?");
$stmt->execute([$imdb_id]);
$movie = $stmt->fetch();

if (!$movie) {
  http_response_code(404);
  echo json_encode(["error" => "Movie not found"]);
  exit;
}

$movie_id = $movie['id'];

// Check if already in watchlist
$check = $pdo->prepare("SELECT id FROM watchlist WHERE user_id = ? AND movie_id = ?");
$check->execute([$user_id, $movie_id]);

if (!$check->fetch()) {
  $insert = $pdo->prepare("INSERT INTO watchlist (user_id, movie_id) VALUES (?, ?)");
  $insert->execute([$user_id, $movie_id]);
}

echo json_encode(["status" => "saved"]);
?>

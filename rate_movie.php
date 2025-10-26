<?php
require 'db.php';
require 'sanitize.php';

$data = json_decode(file_get_contents("php://input"), true);

$username = sanitize_string($data['username']);
$imdb_id = sanitize_string($data['imdb_id']);
$rating = validate_int($data['rating']);

if (!$username || !$imdb_id || !$rating || $rating < 1 || $rating > 5) {
  http_response_code(400);
  echo json_encode(["error" => "Invalid input"]);
  exit;
}

$stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();
$user_id = $user['id'];

$stmt = $pdo->prepare("SELECT id FROM movies WHERE imdb_id = ?");
$stmt->execute([$imdb_id]);
$movie = $stmt->fetch();
$movie_id = $movie['id'];

$check = $pdo->prepare("SELECT id FROM ratings WHERE user_id = ? AND movie_id = ?");
$check->execute([$user_id, $movie_id]);

if ($check->fetch()) {
  $update = $pdo->prepare("UPDATE ratings SET rating = ? WHERE user_id = ? AND movie_id = ?");
  $update->execute([$rating, $user_id, $movie_id]);
} else {
  $insert = $pdo->prepare("INSERT INTO ratings (user_id, movie_id, rating) VALUES (?, ?, ?)");
  $insert->execute([$user_id, $movie_id, $rating]);
}

echo json_encode(["status" => "rated"]);
?>


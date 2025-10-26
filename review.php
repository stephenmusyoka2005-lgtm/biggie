<?php
require 'db.php';
require 'sanitize.php';

$data = json_decode(file_get_contents("php://input"), true);

$username = sanitize_string($data['username']);
$imdb_id = sanitize_string($data['imdb_id']);
$review = sanitize_string($data['review']);

if (!$username || !$imdb_id || !$review) {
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

$insert = $pdo->prepare("INSERT INTO reviews (user_id, movie_id, review, created_at) VALUES (?, ?, ?, NOW())");
$insert->execute([$user_id, $movie_id, $review]);

echo json_encode(["status" => "reviewed"]);
?>

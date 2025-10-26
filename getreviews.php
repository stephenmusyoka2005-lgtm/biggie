<?php
require 'db.php';
require 'sanitize.php';

$imdb_id = sanitize_string($_GET['imdb_id'] ?? '');

if (!$imdb_id) {
  http_response_code(400);
  echo json_encode(["error" => "Invalid IMDb ID"]);
  exit;
}

$stmt = $pdo->prepare("SELECT id FROM movies WHERE imdb_id = ?");
$stmt->execute([$imdb_id]);
$movie = $stmt->fetch();

if (!$movie) {
  http_response_code(404);
  echo json_encode(["error" => "Movie not found"]);
  exit;
}

$movie_id = $movie['id'];

$reviews = $pdo->prepare("
  SELECT u.username, r.review, r.created_at
  FROM reviews r
  JOIN users u ON r.user_id = u.id
  WHERE r.movie_id = ?
  ORDER BY r.created_at DESC
");
$reviews->execute([$movie_id]);

echo json_encode($reviews->fetchAll());
?>

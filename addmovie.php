<?php
require 'db.php';
require 'sanitize.php';

$data = json_decode(file_get_contents("php://input"), true);

$imdb_id = sanitize_string($data['imdb_id']);
$title = sanitize_string($data['title']);
$year = sanitize_string($data['year']);
$poster = sanitize_string($data['poster']);

if (!$imdb_id || !$title || !$year || !$poster) {
  http_response_code(400);
  echo json_encode(["error" => "Missing required fields"]);
  exit;
}

$stmt = $pdo->prepare("SELECT id FROM movies WHERE imdb_id = ?");
$stmt->execute([$imdb_id]);
$movie = $stmt->fetch();

if (!$movie) {
  $insert = $pdo->prepare("INSERT INTO movies (imdb_id, title, year, poster_url) VALUES (?, ?, ?, ?)");
  $insert->execute([$imdb_id, $title, $year, $poster]);
}

echo json_encode(["status" => "ok"]);
?>

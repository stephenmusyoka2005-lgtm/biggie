<?php
require 'db.php';
require 'sanitize.php';

$username = sanitize_string($_GET['username'] ?? '');

if (!$username) {
  http_response_code(400);
  echo json_encode(["error" => "Missing username"]);
  exit;
}

$stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user) {
  http_response_code(404);
  echo json_encode(["error" => "User not found"]);
  exit;
}

$user_id = $user['id'];

$stmt = $pdo->prepare("
  SELECT m.imdb_id, m.title, m.year, m.poster_url
  FROM watchlist w
  JOIN movies m ON w.movie_id = m.id
  WHERE w.user_id = ?
");
$stmt->execute([$user_id]);
$movies = $stmt->fetchAll();

echo json_encode($movies);
?>

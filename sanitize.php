<?php
function sanitize_string($str) {
  return htmlspecialchars(trim($str), ENT_QUOTES, 'UTF-8');
}

function validate_int($val) {
  return filter_var($val, FILTER_VALIDATE_INT);
}

function sanitize_email($email) {
  return filter_var(trim($email), FILTER_SANITIZE_EMAIL);
}

function sanitize_url($url) {
  return filter_var(trim($url), FILTER_SANITIZE_URL);
}
?>

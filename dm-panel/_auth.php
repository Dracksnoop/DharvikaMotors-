<?php
/* Login, session and security helpers for the admin panel. */
require dirname(__DIR__) . '/_inc/store.php';
require __DIR__ . '/config.php';

ini_set('display_errors', '0');
date_default_timezone_set('Asia/Kolkata');

const DM_IDLE_LIMIT = 12 * 3600;   // log out after 12 hours without activity
const DM_MAX_FAILS  = 6;           // wrong passwords allowed ...
const DM_FAIL_WIN   = 900;         // ... per 15 minutes per device/IP

function dm_headers(): void {
    header('X-Robots-Tag: noindex, nofollow');
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    header('Cache-Control: no-store');
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
}

function dm_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('dmpanel');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
    $dir = dm_data_dir();
    if ($dir) { @mkdir("$dir/sessions", 0700, true); if (is_writable("$dir/sessions")) session_save_path("$dir/sessions"); }
    session_start();
    if (!empty($_SESSION['user']) && time() - ($_SESSION['seen'] ?? 0) > DM_IDLE_LIMIT) { $_SESSION = []; session_regenerate_id(true); }
    if (!empty($_SESSION['user'])) $_SESSION['seen'] = time();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function dm_logged_in(): bool { return !empty($_SESSION['user']); }
function dm_csrf(): string { return $_SESSION['csrf'] ?? ''; }
function dm_csrf_ok(?string $t): bool { return is_string($t) && $t !== '' && hash_equals(dm_csrf(), $t); }

/* ---------- Credentials: config.php, unless changed in the panel ---------- */
function dm_cred_file(): string { $d = dm_data_dir(); return $d ? "$d/admin.json" : ''; }
function dm_creds(): array {
    $f = dm_cred_file();
    if ($f && is_file($f)) { $c = json_decode((string) file_get_contents($f), true); if (!empty($c['user']) && !empty($c['hash'])) return $c + ['changed' => true]; }
    return ['user' => DM_ADMIN_USER, 'hash' => DM_ADMIN_HASH, 'changed' => false];
}
function dm_set_password(string $user, string $pass): bool {
    $f = dm_cred_file();
    return $f && file_put_contents($f, json_encode(['user' => $user, 'hash' => password_hash($pass, PASSWORD_DEFAULT), 'at' => date('c')])) !== false;
}

/* ---------- Wrong-password lockout ---------- */
function dm_fail_file(): string { $d = dm_data_dir(); return $d ? "$d/.login-fails.json" : ''; }
function dm_fails(bool $add = false, bool $clear = false): int {
    $f = dm_fail_file(); if (!$f) return 0;
    $h = fopen($f, 'c+'); if (!$h || !flock($h, LOCK_EX)) return 0;
    $all = json_decode(stream_get_contents($h) ?: '{}', true) ?: [];
    $key = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
    $now = time();
    foreach ($all as $k => $ts) { $all[$k] = array_values(array_filter($ts, fn($t) => $t > $now - DM_FAIL_WIN)); if (!$all[$k]) unset($all[$k]); }
    if ($clear) unset($all[$key]);
    if ($add) $all[$key][] = $now;
    $n = count($all[$key] ?? []);
    ftruncate($h, 0); rewind($h); fwrite($h, json_encode($all)); flock($h, LOCK_UN); fclose($h);
    return $n;
}

/** Returns '' on success or a message to show. */
function dm_login(string $user, string $pass): string {
    if (dm_fails() >= DM_MAX_FAILS) return 'Too many wrong attempts. Please wait 15 minutes and try again.';
    $c = dm_creds();
    $ok = hash_equals(strtolower($c['user']), strtolower(trim($user))) & password_verify($pass, $c['hash']);
    if (!$ok) { $n = dm_fails(true); $left = DM_MAX_FAILS - $n; return $left > 0 ? "Wrong ID or password. $left " . ($left === 1 ? 'try' : 'tries') . ' left.' : 'Too many wrong attempts. Please wait 15 minutes and try again.'; }
    dm_fails(false, true);
    session_regenerate_id(true);
    $_SESSION['user'] = $c['user']; $_SESSION['seen'] = time(); $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return '';
}
function dm_logout(): void { $_SESSION = []; if (session_status() === PHP_SESSION_ACTIVE) session_destroy(); }

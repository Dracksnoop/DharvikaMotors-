<?php
/* Dharvika Motors — listings admin panel (login + app shell). */
require __DIR__ . '/_auth.php';
dm_headers();
dm_session();

$error = '';
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!dm_csrf_ok($_POST['csrf'] ?? null)) $error = 'Your session expired. Please try again.';
    elseif (($_POST['do'] ?? '') === 'logout') { dm_logout(); header('Location: ./'); exit; }
    else {
        $error = dm_login((string) ($_POST['user'] ?? ''), (string) ($_POST['pass'] ?? ''));
        if ($error === '') { header('Location: ./'); exit; }
    }
}
$in = dm_logged_in();
$e = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$v = @filemtime(__DIR__ . '/panel.js') . '-' . @filemtime(__DIR__ . '/panel.css');
?><!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title><?= $in ? 'Listings' : 'Sign in' ?> · Dharvika Motors</title>
  <link rel="icon" href="../assets/favicon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="panel.css?v=<?= $e($v) ?>" />
  <?php if ($in): ?><meta name="csrf" content="<?= $e(dm_csrf()) ?>" /><?php endif; ?>
</head>
<body class="<?= $in ? 'is-app' : 'is-login' ?>">
<?php if (!$in): ?>
  <main class="login">
    <form class="login__card" method="post" autocomplete="on">
      <img class="login__logo" src="../assets/logo-dark.webp" alt="Dharvika Motors" />
      <h1>Listings panel</h1>
      <p class="muted">Sign in to add, edit or remove the cars on the website.</p>
      <?php if ($error): ?><p class="alert" role="alert"><?= $e($error) ?></p><?php endif; ?>
      <label class="f"><span>Login ID</span><input name="user" autocomplete="username" required autofocus value="<?= $e($_POST['user'] ?? '') ?>" /></label>
      <label class="f"><span>Password</span><input name="pass" type="password" autocomplete="current-password" required /></label>
      <input type="hidden" name="csrf" value="<?= $e(dm_csrf()) ?>" />
      <button class="b b--red b--lg b--block" type="submit">Sign in</button>
      <a class="login__back" href="../">← Back to the website</a>
    </form>
  </main>
<?php else: ?>
  <header class="top">
    <div class="top__in">
      <a class="top__brand" href="./"><img src="../assets/logo-dark.webp" alt="Dharvika Motors" /><span>Listings</span></a>
      <nav class="top__tabs" role="tablist" aria-label="Sections">
        <button type="button" role="tab" data-tab="live" aria-selected="true">On website <b id="nLive">0</b></button>
        <button type="button" role="tab" data-tab="off" aria-selected="false">Hidden &amp; sold <b id="nOff">0</b></button>
        <button type="button" role="tab" data-tab="leads" aria-selected="false">Enquiries</button>
        <button type="button" role="tab" data-tab="settings" aria-selected="false">Settings</button>
      </nav>
      <div class="top__end">
        <a class="b b--ghost b--sm" href="../cars.html" target="_blank" rel="noopener">View website ↗</a>
        <form method="post"><input type="hidden" name="csrf" value="<?= $e(dm_csrf()) ?>" /><button class="b b--ghost b--sm" name="do" value="logout">Log out</button></form>
      </div>
    </div>
  </header>

  <main class="wrap" id="app">
    <p class="banner" id="pwBanner" hidden>You're still using the starting password. <button type="button" class="link" data-go="settings">Change it now</button> so only you can sign in.</p>

    <section data-panel="live">
      <div class="bar">
        <div><h1>Cars on the website</h1><p class="muted">Customers see these right now. Use ↑ ↓ to change the order; the top car shows first.</p></div>
        <button type="button" class="b b--red b--lg" id="addCar">+ Add a car</button>
      </div>
      <input class="search" type="search" id="qLive" placeholder="Search by model, year, colour…" aria-label="Search cars" />
      <div class="list" id="listLive"></div>
    </section>

    <section data-panel="off" hidden>
      <div class="bar"><div><h1>Hidden &amp; sold</h1><p class="muted">Not shown on the website. Put a car back on sale any time.</p></div></div>
      <div class="list" id="listOff"></div>
    </section>

    <section data-panel="leads" hidden>
      <div class="bar"><div><h1>Enquiries</h1><p class="muted">Test drives, sell requests and newsletter sign-ups from the website. Newest first.</p></div>
        <button type="button" class="b b--ghost" id="reloadLeads">Refresh</button></div>
      <div id="leads"></div>
    </section>

    <section data-panel="settings" hidden>
      <div class="bar"><div><h1>Settings</h1></div></div>
      <form class="card pw" id="pwForm" autocomplete="off">
        <h2>Change password</h2>
        <label class="f"><span>Current password</span><input type="password" id="pwOld" autocomplete="current-password" required /></label>
        <label class="f"><span>New password</span><input type="password" id="pwNew" autocomplete="new-password" minlength="8" required /><small>At least 8 characters. A short sentence is easy to remember and hard to guess.</small></label>
        <label class="f"><span>New password again</span><input type="password" id="pwNew2" autocomplete="new-password" required /></label>
        <p class="msg" id="pwMsg" role="status"></p>
        <button class="b b--red" type="submit">Save new password</button>
      </form>
      <div class="card"><h2>How it works</h2>
        <ul class="howto">
          <li><b>Add a car</b> — photos first (the first photo is the cover), then the details. Press <b>Save &amp; show on website</b>.</li>
          <li><b>Hide</b> a car to take it off the website for now; <b>Mark sold</b> when it's gone. Both keep the listing here.</li>
          <li><b>Delete</b> removes the listing and its photos for good.</li>
          <li>Changes appear on the website straight away. Customers see them the next time a page opens.</li>
        </ul>
      </div>
    </section>
  </main>

  <!-- Add / edit a car -->
  <div class="sheet" id="sheet" hidden>
    <div class="sheet__scrim" data-close></div>
    <form class="sheet__box" id="carForm" novalidate>
      <header class="sheet__head"><h2 id="sheetTitle">Add a car</h2><button type="button" class="x" data-close aria-label="Close">×</button></header>
      <div class="sheet__body" id="sheetBody"></div>
      <footer class="sheet__foot">
        <p class="msg msg--err" id="formMsg" role="alert"></p>
        <button type="button" class="b b--ghost" id="saveHidden">Save, keep hidden</button>
        <button type="submit" class="b b--red b--lg" id="saveLive">Save &amp; show on website</button>
      </footer>
    </form>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
  <script src="panel.js?v=<?= $e($v) ?>"></script>
<?php endif; ?>
</body>
</html>

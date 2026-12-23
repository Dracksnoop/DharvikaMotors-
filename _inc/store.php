<?php
/*
 * Shared storage for the website's PHP: where data lives, and reading/writing the
 * car listings. Used by inventory.php (public), lead.php (forms) and dm-panel/ (admin).
 *
 * Data folder (listings, enquiries, admin login) — kept OUTSIDE public_html when the
 * host allows it, so deploys never overwrite it and nobody can download it:
 *   /home/<account>/dharvika-data/
 * Fallback if that isn't writable: public_html/_data/ (locked with .htaccess).
 */

define('DM_ROOT', dirname(__DIR__));

function dm_lock_dir(string $d): void {
    // Inside the web root: refuse all web access to the folder.
    if (strpos((string) realpath($d), (string) realpath(DM_ROOT)) === 0 && !is_file("$d/.htaccess")) {
        @file_put_contents("$d/.htaccess", "Require all denied\nDeny from all\n");
        @file_put_contents("$d/index.html", '');
    }
}

function dm_data_dir(): string {
    static $dir = null;
    if ($dir !== null) return $dir;
    $env = getenv('DM_DATA_DIR');
    $candidates = $env ? [$env] : [dirname(DM_ROOT) . '/dharvika-data', DM_ROOT . '/_data'];
    foreach ($candidates as $d) {
        if (!is_dir($d)) @mkdir($d, 0750, true);
        if (is_dir($d) && is_writable($d)) { dm_lock_dir($d); return $dir = $d; }
    }
    return $dir = '';
}

/* ---------- Car listings ---------- */

function dm_inventory_file(): string { $d = dm_data_dir(); return $d ? "$d/inventory.json" : ''; }

/** All cars (every status), in display order. Falls back to the starter list in the repo. */
function dm_inventory_load(): array {
    $f = dm_inventory_file();
    if ($f && is_file($f)) {
        $cars = json_decode((string) file_get_contents($f), true);
        if (is_array($cars)) return $cars;
    }
    $seed = json_decode((string) @file_get_contents(DM_ROOT . '/inventory-seed.json'), true);
    return is_array($seed) ? $seed : [];
}

/** Save the whole list atomically, keeping a dated backup of the previous version. */
function dm_inventory_save(array $cars): bool {
    $f = dm_inventory_file();
    if (!$f) return false;
    $dir = dirname($f);
    $lock = fopen("$dir/.inventory.lock", 'c');
    if (!$lock || !flock($lock, LOCK_EX)) return false;
    if (is_file($f)) {
        @mkdir("$dir/backups", 0750, true);
        @copy($f, "$dir/backups/inventory-" . date('Ymd-His') . '.json');
        $old = glob("$dir/backups/inventory-*.json") ?: [];
        sort($old);
        foreach (array_slice($old, 0, max(0, count($old) - 50)) as $o) @unlink($o); // keep the last 50
    }
    $tmp = "$f." . bin2hex(random_bytes(4)) . '.tmp';
    $ok = file_put_contents($tmp, json_encode(array_values($cars), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT)) !== false && rename($tmp, $f);
    if (!$ok) @unlink($tmp);
    flock($lock, LOCK_UN); fclose($lock);
    if ($ok) { require_once __DIR__ . '/seo.php'; dm_discovery_refresh(true); } // sitemap.xml + llms.txt follow the listings
    return $ok;
}

/** Folder for photos uploaded in the admin panel (public, but scripts can never run there). */
function dm_uploads_dir(): string {
    $d = DM_ROOT . '/uploads/cars';
    if (!is_dir($d)) @mkdir($d, 0755, true);
    $root = DM_ROOT . '/uploads';
    if (is_dir($root) && !is_file("$root/.htaccess")) {
        @file_put_contents("$root/.htaccess", "Options -Indexes -ExecCGI\nRemoveHandler .php .phtml .php3 .php4 .php5 .php7 .php8 .phar\nRemoveType .php .phtml .phar\n<FilesMatch \"\\.(php|phtml|phar|pl|py|cgi|sh)$\">\n  Require all denied\n  Deny from all\n</FilesMatch>\n");
    }
    return $d;
}

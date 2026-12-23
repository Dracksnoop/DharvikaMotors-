<?php
/*
 * The live list of cars for sale, as a tiny script every page loads before cars-data.js:
 *   window.DM_INVENTORY = [ ...cars shown on the website... ];
 * Never cached, so a change saved in the admin panel shows on the next page load.
 */
require __DIR__ . '/_inc/store.php';
require_once __DIR__ . '/_inc/seo.php';

// keep sitemap.xml and llms.txt in step with the listings (a quick date check; rebuilds only after a change)
dm_discovery_refresh();

header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-LiteSpeed-Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');

$public = ['id', 'brand', 'model', 'variant', 'year', 'price', 'was', 'km', 'fuel', 'gear', 'owner', 'body', 'seats', 'color',
           'reg', 'regYear', 'insurance', 'insuranceTill', 'engine', 'power', 'mileage', 'tag', 'features', 'notes', 'photos', 'credit'];
$out = [];
foreach (dm_inventory_load() as $c) {
    if (!is_array($c) || ($c['status'] ?? 'live') !== 'live') continue;
    $out[] = array_intersect_key($c, array_flip($public)) + ['status' => 'live'];
}
// JSON_HEX_* keeps "</script>" and quotes in any text field harmless inside JS.
echo 'window.DM_INVENTORY = ', json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT), ";\n";

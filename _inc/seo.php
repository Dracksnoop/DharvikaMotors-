<?php
/*
 * Search engines and AI assistants.
 *
 *  - sitemap.xml  every page and every car for sale, with photos, for Google and Bing
 *  - llms.txt     a plain-text summary of the business and today's stock, for AI tools
 *                 (ChatGPT, Claude, Perplexity, Gemini...) that read sites without running JavaScript
 *
 * Both files are written into the site folder and rebuilt automatically whenever the
 * listings change (see dm_discovery_refresh), so they never go stale and never need a deploy.
 */

require_once __DIR__ . '/store.php';

const DM_SITE = 'https://dharvikamotors.in';
const DM_PHONE = '+91 88218 43333';
const DM_WA = '918821843333';
const DM_EMAIL = 'hello@dharvikamotors.in';
const DM_ADDRESS = '79, Swami Vivekanand Nagar, Telephone Square, Indore, Madhya Pradesh 452016, India';

/** Cars currently shown on the website, in display order. */
function dm_public_cars(): array {
    $out = [];
    foreach (dm_inventory_load() as $c) {
        if (is_array($c) && ($c['status'] ?? 'live') === 'live' && !empty($c['id'])) $out[] = $c;
    }
    return $out;
}

function dm_lakh($p): string {
    $p = (float) $p;
    return $p >= 1e7 ? '₹' . rtrim(rtrim(number_format($p / 1e7, 2, '.', ''), '0'), '.') . ' Crore'
                     : '₹' . rtrim(rtrim(number_format($p / 1e5, 2, '.', ''), '0'), '.') . ' Lakh';
}
function dm_owner($n): string { $n = (int) $n; return [1 => '1st owner', 2 => '2nd owner', 3 => '3rd owner'][$n] ?? $n . 'th owner'; }
function dm_brand_short(string $b): string { return $b === 'Maruti Suzuki' ? 'Maruti' : $b; }
function dm_car_name(array $c): string { return trim(($c['year'] ?? '') . ' ' . ($c['brand'] ?? '') . ' ' . ($c['model'] ?? '')); }
function dm_car_url(array $c): string { return DM_SITE . '/car.php?id=' . rawurlencode((string) $c['id']); }
function dm_abs(string $p): string { return preg_match('~^https?://~', $p) ? $p : DM_SITE . '/' . ltrim($p, '/'); }
function dm_car_photos(array $c): array {
    $p = array_values(array_filter((array) ($c['photos'] ?? []), 'is_string'));
    return $p ?: ['assets/placeholder-car.svg'];
}
function dm_car_summary(array $c): string {
    $bits = [number_format((int) ($c['km'] ?? 0)) . ' km', $c['fuel'] ?? '', $c['gear'] ?? '', dm_owner($c['owner'] ?? 1)];
    if (!empty($c['reg'])) $bits[] = 'registered ' . $c['reg'];
    return implode(', ', array_filter($bits));
}
function dm_car_description(array $c): string {
    return 'Certified used ' . dm_car_name($c) . ' ' . ($c['variant'] ?? '') . ', ' . dm_car_summary($c) . ', for ' . dm_lakh($c['price'] ?? 0)
        . ' at Dharvika Motors, Indore. 212-point inspected, fixed price, 7-day money-back.';
}

/** schema.org data for one car: Car + Product with an Offer, plus breadcrumbs. */
function dm_car_schema(array $c): array {
    $url = dm_car_url($c);
    $car = [
        '@type' => ['Car', 'Product'],
        '@id' => $url . '#car',
        'name' => dm_car_name($c) . ' ' . ($c['variant'] ?? ''),
        'url' => $url,
        'description' => dm_car_description($c),
        'image' => array_map('dm_abs', dm_car_photos($c)),
        'brand' => ['@type' => 'Brand', 'name' => $c['brand'] ?? ''],
        'model' => $c['model'] ?? '',
        'vehicleModelDate' => (string) ($c['year'] ?? ''),
        'bodyType' => $c['body'] ?? '',
        'fuelType' => $c['fuel'] ?? '',
        'vehicleTransmission' => $c['gear'] ?? '',
        'numberOfPreviousOwners' => (int) ($c['owner'] ?? 1),
        'mileageFromOdometer' => ['@type' => 'QuantitativeValue', 'value' => (int) ($c['km'] ?? 0), 'unitCode' => 'KMT'],
        'itemCondition' => 'https://schema.org/UsedCondition',
        'offers' => [
            '@type' => 'Offer', 'url' => $url, 'price' => (int) ($c['price'] ?? 0), 'priceCurrency' => 'INR',
            'availability' => 'https://schema.org/InStock', 'itemCondition' => 'https://schema.org/UsedCondition',
            'seller' => ['@id' => DM_SITE . '/#dealer'],
            'areaServed' => ['@type' => 'City', 'name' => 'Indore'],
        ],
    ];
    if (!empty($c['color'])) $car['color'] = $c['color'];
    if (!empty($c['seats'])) $car['seatingCapacity'] = (int) $c['seats'];
    return [
        '@context' => 'https://schema.org',
        '@graph' => [
            $car,
            ['@type' => 'BreadcrumbList', 'itemListElement' => [
                ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => DM_SITE . '/'],
                ['@type' => 'ListItem', 'position' => 2, 'name' => 'Used cars', 'item' => DM_SITE . '/cars.html'],
                ['@type' => 'ListItem', 'position' => 3, 'name' => dm_car_name($c), 'item' => $url],
            ]],
        ],
    ];
}

/** Questions and answers from a page's FAQ accordion (so llms.txt says exactly what the site says). */
function dm_page_faq(string $file): array {
    $html = (string) @file_get_contents(DM_ROOT . '/' . $file);
    preg_match_all('~<details class="acc__item"[^>]*><summary>(.*?)<i></i></summary><div class="acc__body">(.*?)</div></details>~s', $html, $m, PREG_SET_ORDER);
    $clean = fn($s) => trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($s), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
    return array_map(fn($x) => [$clean($x[1]), $clean($x[2])], $m);
}

function dm_xml($s): string { return htmlspecialchars((string) $s, ENT_XML1 | ENT_QUOTES, 'UTF-8'); }

function dm_build_sitemap(array $cars): string {
    $pages = [
        ['', 'index.html', 'daily', '1.0'],
        ['cars.html', 'cars.html', 'daily', '0.9'],
        ['sell.html', 'sell.html', 'monthly', '0.8'],
        ['privacy.html', 'privacy.html', 'yearly', '0.2'],
        ['terms.html', 'terms.html', 'yearly', '0.2'],
    ];
    $x = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
       . "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" xmlns:image=\"http://www.google.com/schemas/sitemap-image/1.1\">\n";
    $invTime = max(@filemtime(dm_inventory_file()) ?: 0, @filemtime(DM_ROOT . '/inventory-seed.json') ?: 0);
    foreach ($pages as [$path, $file, $freq, $prio]) {
        $t = max(@filemtime(DM_ROOT . "/$file") ?: 0, in_array($file, ['index.html', 'cars.html']) ? $invTime : 0);
        $x .= "  <url><loc>" . dm_xml(DM_SITE . "/$path") . "</loc>" . ($t ? '<lastmod>' . date('c', $t) . '</lastmod>' : '')
            . "<changefreq>$freq</changefreq><priority>$prio</priority></url>\n";
    }
    foreach ($cars as $c) {
        $t = strtotime((string) ($c['updated'] ?? $c['added'] ?? '')) ?: $invTime;
        $x .= "  <url><loc>" . dm_xml(dm_car_url($c)) . "</loc>" . ($t ? '<lastmod>' . date('c', $t) . '</lastmod>' : '')
            . "<changefreq>weekly</changefreq><priority>0.7</priority>";
        foreach (array_slice(dm_car_photos($c), 0, 10) as $p) {
            if (str_ends_with($p, '.svg')) continue;
            $x .= "<image:image><image:loc>" . dm_xml(dm_abs($p)) . "</image:loc></image:image>";
        }
        $x .= "</url>\n";
    }
    return $x . "</urlset>\n";
}

function dm_build_llms(array $cars): string {
    $n = count($cars);
    $prices = array_map(fn($c) => (int) ($c['price'] ?? 0), $cars);
    $range = $n ? dm_lakh(min($prices)) . ' to ' . dm_lakh(max($prices)) : '';
    $t = "# Dharvika Motors\n\n"
       . "> Certified pre-owned (used) car dealer in Indore, Madhya Pradesh, India. Buy an inspected used car at a fixed price, or sell your car and get paid the same day. Mostly family hatchbacks, sedans, SUVs and 7-seaters for Indian middle-class budgets.\n\n"
       . "## Key facts\n\n"
       . "- Showroom: " . DM_ADDRESS . "\n"
       . "- Phone: " . DM_PHONE . " (also WhatsApp: https://wa.me/" . DM_WA . ")\n"
       . "- Email: " . DM_EMAIL . "\n"
       . "- Open: every day, 10:00 to 20:00 (IST)\n"
       . "- Website: " . DM_SITE . "/\n"
       . ($n ? "- Cars for sale right now: $n, priced $range\n" : '')
       . "- Every car passes a 212-point inspection and is sold at a fixed price\n"
       . "- 7-day money-back promise (under 300 km driven; terms apply)\n"
       . "- 1-year engine and gearbox warranty; free RC transfer\n"
       . "- Car loans through partner banks and NBFCs; exchange of your old car accepted\n"
       . "- Selling a car: free inspection at the showroom or at your doorstep, written offer, same-day bank transfer, running loans closed for you\n\n"
       . "## Main pages\n\n"
       . "- [Home](" . DM_SITE . "/): overview, featured cars, EMI calculator, showroom and test-drive booking\n"
       . "- [All used cars](" . DM_SITE . "/cars.html): every car for sale, with filters for budget, brand, body type, fuel and transmission\n"
       . "- [Sell your car](" . DM_SITE . "/sell.html): get a valuation and sell your car in Indore\n"
       . "- [Terms and conditions](" . DM_SITE . "/terms.html): money-back, warranty and test-drive terms\n"
       . "- [Privacy policy](" . DM_SITE . "/privacy.html)\n\n";
    if ($n) {
        $t .= "## Cars for sale (updated " . date('j F Y') . ")\n\n"
            . "Prices are fixed and include RC transfer. Each link opens the car's page with photos, specifications and the inspection report.\n\n";
        foreach ($cars as $c) {
            $line = '- [' . dm_car_name($c) . ' ' . ($c['variant'] ?? '') . '](' . dm_car_url($c) . '): ' . dm_lakh($c['price'] ?? 0);
            if (!empty($c['was']) && $c['was'] > ($c['price'] ?? 0)) $line .= ' (was ' . dm_lakh($c['was']) . ')';
            $line .= ', ' . dm_car_summary($c);
            if (!empty($c['body'])) $line .= ', ' . $c['body'] . (!empty($c['seats']) ? ', ' . (int) $c['seats'] . ' seats' : '');
            $t .= $line . "\n";
        }
        $t .= "\n";
    }
    $faq = array_merge(dm_page_faq('index.html'), dm_page_faq('sell.html'));
    if ($faq) {
        $t .= "## Frequently asked questions\n\n";
        foreach ($faq as [$q, $a]) $t .= "### $q\n\n$a\n\n";
    }
    return $t;
}

function dm_write_atomic(string $file, string $data): bool {
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $data) === false) return false;
    if (!@rename($tmp, $file)) { @unlink($tmp); return false; }
    return true;
}

/**
 * Rebuild sitemap.xml and llms.txt when the listings, the pages or this code are newer than
 * the files (or always, with $force). Cheap enough to call on every page view.
 */
function dm_discovery_refresh(bool $force = false): void {
    $sm = DM_ROOT . '/sitemap.xml';
    $ll = DM_ROOT . '/llms.txt';
    if (!$force && is_file($sm) && is_file($ll)) {
        $have = min(filemtime($sm), filemtime($ll));
        $src = max(@filemtime(dm_inventory_file()) ?: 0, @filemtime(DM_ROOT . '/inventory-seed.json') ?: 0,
                   filemtime(__FILE__), @filemtime(DM_ROOT . '/index.html') ?: 0, @filemtime(DM_ROOT . '/sell.html') ?: 0);
        if ($have >= $src) return;
    }
    $cars = dm_public_cars();
    dm_write_atomic($sm, dm_build_sitemap($cars));
    dm_write_atomic($ll, dm_build_llms($cars));
}

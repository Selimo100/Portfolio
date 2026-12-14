<?php

declare(strict_types=1);

/** Same-origin JSON feed for the Offline page and existing consumers. */

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: private, max-age=300');

require_once __DIR__ . '/lib/spotify.php';

$range = $_GET['range'] ?? 'short_term';
$type = $_GET['type'] ?? null;
if (!in_array($range, SPOTIFY_RANGES, true) || ($type !== null && !in_array($type, SPOTIFY_TYPES, true))) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid Spotify range or item type.']);
    exit;
}

$legacy = !isset($_GET['range']) && !isset($_GET['type']);
$limit = $legacy ? 3 : SPOTIFY_LIMIT;
$payload = [];
foreach ($type === null ? SPOTIFY_TYPES : [$type] as $kind) {
    $result = spotify_cached_top($kind, $range);
    $items = array_slice($result['items'], 0, $limit);
    $payload[$kind] = array_map(
        $kind === 'tracks'
            ? static fn(array $item): array => [
                'title' => (string) ($item['name'] ?? ''),
                'artist' => (string) ($item['artists'] ?? ''),
                'url' => (string) ($item['url'] ?? ''),
                'cover' => (string) ($item['cover'] ?? ''),
            ]
            : static fn(array $item): array => [
                'name' => (string) ($item['name'] ?? ''),
                'url' => (string) ($item['url'] ?? ''),
                'image' => (string) ($item['image'] ?? ''),
            ],
        $items
    );
    if ($legacy) {
        unset($result['meta']['stale']);
    }
    $payload[$kind . '_meta'] = $result['meta'];
}

echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

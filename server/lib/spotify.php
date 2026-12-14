<?php

declare(strict_types=1);

/** Owner-only Spotify authorization and a bounded cache of public top items. */

const SPOTIFY_TOP_CACHE = __DIR__ . '/../storage/spotify-top-v3.json';
const SPOTIFY_CACHE_TTL = 6 * 3600;
const SPOTIFY_STALE_LIMIT = 7 * 24 * 3600;
const SPOTIFY_RANGES = ['short_term', 'medium_term'];
const SPOTIFY_TYPES = ['tracks', 'artists'];
const SPOTIFY_LIMIT = 5;

/** @return array{client_id:string,client_secret:string,redirect_uri:string,refresh_token:string,publish_top_items:bool} */
function spotify_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $file = __DIR__ . '/../config/spotify.php';
    $fromFile = is_readable($file) ? require $file : [];
    $publish = getenv('SPOTIFY_PUBLISH_TOP_ITEMS');
    $config = [
        'client_id' => (string) (getenv('SPOTIFY_CLIENT_ID') ?: ($fromFile['client_id'] ?? '')),
        'client_secret' => (string) (getenv('SPOTIFY_CLIENT_SECRET') ?: ($fromFile['client_secret'] ?? '')),
        'redirect_uri' => (string) (getenv('SPOTIFY_REDIRECT_URI') ?: ($fromFile['redirect_uri'] ?? '')),
        'refresh_token' => (string) (getenv('SPOTIFY_REFRESH_TOKEN') ?: ($fromFile['refresh_token'] ?? '')),
        'publish_top_items' => $publish === false ? ($fromFile['publish_top_items'] ?? false) === true : $publish === '1',
    ];

    return $config;
}

function spotify_retry_delay(string $value, int $now): int
{
    if (ctype_digit($value)) {
        return max(1, (int) $value);
    }
    $date = $value === '' ? false : strtotime($value);
    return $date === false ? 300 : max(1, $date - $now);
}

/** @return array{status:int,data:?array,retry_after:int} */
function spotify_request(string $url, array $options): array
{
    if (!function_exists('curl_init')) {
        return ['status' => 0, 'data' => null, 'retry_after' => 0];
    }

    $retryAfter = '';
    $ch = curl_init($url);
    curl_setopt_array($ch, $options + [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 6,
        CURLOPT_HEADERFUNCTION => static function ($handle, string $line) use (&$retryAfter): int {
            if (stripos($line, 'Retry-After:') === 0) {
                $retryAfter = trim(substr($line, 12));
            }
            return strlen($line);
        },
    ]);

    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    unset($ch);
    $decoded = is_string($body) ? json_decode($body, true) : null;

    return [
        'status' => $status,
        'data' => is_array($decoded) ? $decoded : null,
        'retry_after' => $status === 429 ? spotify_retry_delay($retryAfter, time()) : 0,
    ];
}

function spotify_token_response(array $fields, array $config): array
{
    return spotify_request('https://accounts.spotify.com/api/token', [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($fields),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/x-www-form-urlencoded',
            'Authorization: Basic ' . base64_encode($config['client_id'] . ':' . $config['client_secret']),
        ],
    ]);
}

/** Used by the existing owner authorization flow. */
function spotify_token_request(array $fields): ?array
{
    $config = spotify_config();
    if ($config['client_id'] === '' || $config['client_secret'] === '' || !function_exists('curl_init')) {
        return null;
    }
    $response = spotify_token_response($fields, $config);
    return $response['status'] === 200 ? $response['data'] : null;
}

/** @return array{status:int,data:?array,retry_after:int} */
function spotify_fetch_top(string $type, string $range, array $config): array
{
    // Reuse the owner token for callers that request both views in one response.
    static $tokenResponse = null;
    $tokenResponse ??= spotify_token_response([
        'grant_type' => 'refresh_token',
        'refresh_token' => $config['refresh_token'],
    ], $config);
    $token = $tokenResponse['data']['access_token'] ?? null;
    if ($tokenResponse['status'] !== 200 || !is_string($token) || $token === '') {
        return $tokenResponse;
    }

    $query = http_build_query(['limit' => SPOTIFY_LIMIT, 'time_range' => $range]);
    return spotify_request("https://api.spotify.com/v1/me/top/{$type}?{$query}", [
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $token],
    ]);
}

function spotify_normalise_items(string $type, array $items): array
{
    $result = [];
    foreach (array_slice($items, 0, SPOTIFY_LIMIT) as $item) {
        if (!is_array($item) || !is_string($item['name'] ?? null)) {
            continue;
        }
        $track = $type === 'tracks';
        $images = $track ? ($item['album']['images'] ?? []) : ($item['images'] ?? []);
        $image = (string) ($images[1]['url'] ?? $images[0]['url'] ?? '');
        $entry = ['name' => $item['name'], 'url' => (string) ($item['external_urls']['spotify'] ?? '')];
        if ($track) {
            $artists = array_map(
                static fn($artist): string => (string) ($artist['name'] ?? ''),
                is_array($item['artists'] ?? null) ? $item['artists'] : []
            );
            $entry += [
                'artists' => implode(', ', array_filter($artists)),
                'cover' => $image,
                'album' => (string) ($item['album']['name'] ?? ''),
            ];
        } else {
            $entry['image'] = $image;
        }
        $result[] = $entry;
    }

    return $result;
}

/** The cache has at most four slots (two ranges by two types). */
function spotify_read_top_cache(): array
{
    $raw = is_readable(SPOTIFY_TOP_CACHE) ? @file_get_contents(SPOTIFY_TOP_CACHE, false, null, 0, 65536) : false;
    $state = is_string($raw) ? json_decode($raw, true) : null;
    $slots = [];
    foreach (SPOTIFY_TYPES as $type) {
        foreach (SPOTIFY_RANGES as $range) {
            $key = "$type:$range";
            $slot = $state['slots'][$key] ?? null;
            if (is_array($slot) && is_int($slot['fetched_at'] ?? null)
                && $slot['fetched_at'] > time() - SPOTIFY_STALE_LIMIT
                && $slot['fetched_at'] <= time() && is_array($slot['items'] ?? null)) {
                $slots[$key] = [
                    'fetched_at' => $slot['fetched_at'],
                    'items' => array_slice(array_values(array_filter($slot['items'], 'is_array')), 0, SPOTIFY_LIMIT),
                ];
            }
        }
    }

    return ['retry_at' => max(0, (int) ($state['retry_at'] ?? 0)), 'slots' => $slots];
}

function spotify_write_top_cache(array $state): void
{
    $data = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $temp = $data === false ? false : @tempnam(dirname(SPOTIFY_TOP_CACHE), '.spotify-');
    if ($temp === false) {
        return;
    }
    if (@file_put_contents($temp, $data) !== strlen($data) || !@rename($temp, SPOTIFY_TOP_CACHE)) {
        @unlink($temp);
    }
}

/** @return array{items:array,meta:array{fetched_at:?int,next_refresh_at:?int,stale:bool}} */
function spotify_cached_top(string $type, string $range): array
{
    $result = static function (?array $slot): array {
        $fetched = $slot['fetched_at'] ?? null;
        return [
            'items' => $slot['items'] ?? [],
            'meta' => [
                'fetched_at' => $fetched,
                'next_refresh_at' => $fetched === null ? null : $fetched + SPOTIFY_CACHE_TTL,
                'stale' => $fetched !== null && $fetched + SPOTIFY_CACHE_TTL <= time(),
            ],
        ];
    };
    if (!in_array($type, SPOTIFY_TYPES, true) || !in_array($range, SPOTIFY_RANGES, true)) {
        return $result(null);
    }
    $config = spotify_config();
    if (!$config['publish_top_items']) {
        return $result(null);
    }

    $key = "$type:$range";
    $state = spotify_read_top_cache();
    $slot = $state['slots'][$key] ?? null;
    $ready = static fn(array $state, ?array $slot): bool =>
        $state['retry_at'] > time() || ($slot !== null && $slot['fetched_at'] + SPOTIFY_CACHE_TTL > time());

    if ($ready($state, $slot) || $config['client_id'] === '' || $config['client_secret'] === ''
        || $config['refresh_token'] === '' || !function_exists('curl_init')) {
        return $result($slot);
    }

    // A separate lock file guards both in-flight refresh and writes. Readers
    // can serve the old complete file while another request refreshes.
    $lock = @fopen(SPOTIFY_TOP_CACHE . '.lock', 'c');
    if ($lock === false) {
        return $result($slot);
    }
    try {
        if (!flock($lock, LOCK_EX | LOCK_NB)) {
            return $result($slot);
        }
        $state = spotify_read_top_cache();
        $slot = $state['slots'][$key] ?? null;
        if ($ready($state, $slot)) {
            return $result($slot);
        }

        $response = spotify_fetch_top($type, $range, $config);
        if ($response['status'] === 200 && is_array($response['data']['items'] ?? null)) {
            $slot = [
                'items' => spotify_normalise_items($type, $response['data']['items']),
                'fetched_at' => time(),
            ];
            $state['slots'][$key] = $slot;
        } else {
            $status = $response['status'];
            if (in_array($status, [400, 401, 403], true)) {
                // A rejected owner authorization must not keep publishing old data.
                $state['slots'] = [];
                $slot = null;
            }
            $delay = $status === 429 ? $response['retry_after'] : 900;
            $state['retry_at'] = time() + min($delay, PHP_INT_MAX - time());
        }
        spotify_write_top_cache($state);
        return $result($slot);
    } finally {
        fclose($lock);
    }
}

/** Preserve the existing Momo profile context caller. */
function spotify_top_tracks(int $limit = SPOTIFY_LIMIT, string $timeRange = 'short_term'): array
{
    return array_slice(spotify_cached_top('tracks', $timeRange)['items'], 0, max(0, $limit));
}

<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const ROOM_DIR = __DIR__ . '/../data/rooms';

function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function generate_code(): string
{
    $chars = 'abcdefghijklmnopqrstuvwxyz';
    $pick = static function (int $n) use ($chars): string {
        $s = '';
        for ($i = 0; $i < $n; $i++) {
            $s .= $chars[random_int(0, strlen($chars) - 1)];
        }
        return $s;
    };
    return $pick(3) . '-' . $pick(4) . '-' . $pick(3);
}

/** Accepts "abc-defg-hij", "abcdefghij" or a full meeting URL. Returns normalized code or null. */
function normalize_code(string $input): ?string
{
    $input = strtolower(trim($input));
    if ($input === '') {
        return null;
    }
    if (preg_match('~([a-z0-9]{3}-[a-z0-9]{4}-[a-z0-9]{3})(?:[/?#]|$)~', $input, $m)) {
        return $m[1];
    }
    $clean = preg_replace('/[^a-z0-9]/', '', $input);
    if (is_string($clean) && strlen($clean) === 10) {
        return substr($clean, 0, 3) . '-' . substr($clean, 3, 4) . '-' . substr($clean, 7, 3);
    }
    return null;
}

function room_path(string $code): string
{
    return ROOM_DIR . '/' . $code . '.json';
}

function create_room_file(string $code): bool
{
    if (!is_dir(ROOM_DIR) && !@mkdir(ROOM_DIR, 0775, true)) {
        return false;
    }
    $room = [
        'code' => $code,
        'created' => time(),
        'participants' => new stdClass(),
        'signals' => new stdClass(),
        'events' => [],
        'nextEventId' => 1,
    ];
    return @file_put_contents(room_path($code), json_encode($room), LOCK_EX) !== false;
}

function base_url(): string
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $scheme = $https ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $dir = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/api/room.php'))), '/');
    return $scheme . '://' . $host . $dir;
}

function room_url(string $code): string
{
    return base_url() . '/room.php?code=' . $code;
}

function cleanup_old_rooms(): void
{
    // Remove room files untouched for 24h (housekeeping, not a new feature).
    if (random_int(1, 20) !== 1 || !is_dir(ROOM_DIR)) {
        return;
    }
    foreach (glob(ROOM_DIR . '/*.json') ?: [] as $f) {
        if (@filemtime($f) < time() - 86400) {
            @unlink($f);
        }
    }
}

$raw = file_get_contents('php://input');
$body = $raw ? json_decode($raw, true) : null;
if (!is_array($body)) {
    $body = [];
}
$action = (string)($_GET['action'] ?? $_POST['action'] ?? $body['action'] ?? '');

try {
    switch ($action) {
        case 'create':
            cleanup_old_rooms();
            $code = '';
            for ($i = 0; $i < 20; $i++) {
                $candidate = generate_code();
                if (!file_exists(room_path($candidate))) {
                    $code = $candidate;
                    break;
                }
            }
            if ($code === '' || !create_room_file($code)) {
                respond(['ok' => false, 'error' => 'Could not create room. Check data/rooms permissions.'], 500);
            }
            respond(['ok' => true, 'code' => $code, 'url' => room_url($code)]);

        case 'validate':
            $input = (string)($_GET['code'] ?? $_POST['code'] ?? $body['code'] ?? '');
            $code = normalize_code($input);
            if ($code === null) {
                respond(['ok' => false, 'error' => 'Invalid meeting code. Use the format xxx-xxxx-xxx.'], 400);
            }
            if (!file_exists(room_path($code)) && !create_room_file($code)) {
                respond(['ok' => false, 'error' => 'Could not open room. Check data/rooms permissions.'], 500);
            }
            respond(['ok' => true, 'code' => $code, 'url' => room_url($code)]);

        default:
            respond(['ok' => false, 'error' => 'Unknown action'], 400);
    }
} catch (Throwable $e) {
    respond(['ok' => false, 'error' => 'Server error'], 500);
}

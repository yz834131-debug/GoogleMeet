<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const ROOM_DIR = __DIR__ . '/../data/rooms';
const STALE_SECONDS = 15;
const MAX_EVENTS = 200;
const MAX_QUEUE = 300;

function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function clean_code(string $code): ?string
{
    $code = strtolower(trim($code));
    return preg_match('/^[a-z0-9]{3}-[a-z0-9]{4}-[a-z0-9]{3}$/', $code) ? $code : null;
}

function clean_id(string $id): ?string
{
    return preg_match('/^[A-Za-z0-9_-]{6,64}$/', $id) ? $id : null;
}

function clean_name(string $name): string
{
    $name = trim(strip_tags($name));
    $name = preg_replace('/\s+/u', ' ', $name) ?? '';
    if ($name === '') {
        $name = 'Google User';
    }
    return mb_substr($name, 0, 40);
}

/**
 * Open room file with an exclusive lock, run $fn(&$room) and write it back.
 * Returns whatever $fn returns.
 */
function with_room(string $code, callable $fn)
{
    if (!is_dir(ROOM_DIR) && !@mkdir(ROOM_DIR, 0775, true)) {
        respond(['ok' => false, 'error' => 'Storage unavailable'], 500);
    }
    $path = ROOM_DIR . '/' . $code . '.json';
    $fh = @fopen($path, 'c+');
    if (!$fh) {
        respond(['ok' => false, 'error' => 'Cannot open room'], 500);
    }
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $room = $raw ? json_decode($raw, true) : null;
    if (!is_array($room)) {
        $room = ['code' => $code, 'created' => time()];
    }
    $room['participants'] = (isset($room['participants']) && is_array($room['participants'])) ? $room['participants'] : [];
    $room['signals'] = (isset($room['signals']) && is_array($room['signals'])) ? $room['signals'] : [];
    $room['events'] = (isset($room['events']) && is_array($room['events'])) ? $room['events'] : [];
    $room['nextEventId'] = (int)($room['nextEventId'] ?? 1);

    $result = $fn($room);

    // Normalise empty arrays used as maps so they encode as {}
    $room['participants'] = (object)$room['participants'];
    $room['signals'] = (object)$room['signals'];
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($room, JSON_UNESCAPED_UNICODE));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $result;
}

function add_event(array &$room, string $type, string $from, array $data): void
{
    $id = $room['nextEventId']++;
    $room['events'][] = [
        'id' => $id,
        'type' => $type,
        'from' => $from,
        'data' => $data,
        'time' => microtime(true),
    ];
    if (count($room['events']) > MAX_EVENTS) {
        $room['events'] = array_slice($room['events'], -MAX_EVENTS);
    }
}

function remove_participant(array &$room, string $id, string $reason = 'left'): void
{
    if (!isset($room['participants'][$id])) {
        return;
    }
    $name = $room['participants'][$id]['name'] ?? '';
    unset($room['participants'][$id], $room['signals'][$id]);
    add_event($room, 'user_left', $id, ['name' => $name, 'reason' => $reason]);
}

function cleanup_stale(array &$room): void
{
    $now = time();
    foreach (array_keys($room['participants']) as $pid) {
        $last = (int)($room['participants'][$pid]['lastSeen'] ?? 0);
        if ($now - $last > STALE_SECONDS) {
            remove_participant($room, (string)$pid, 'timeout');
        }
    }
}

function public_participants(array $room): array
{
    $out = [];
    foreach ($room['participants'] as $pid => $p) {
        $out[] = [
            'id' => (string)$pid,
            'name' => $p['name'],
            'mic' => (bool)$p['mic'],
            'cam' => (bool)$p['cam'],
            'screen' => (bool)$p['screen'],
            'hand' => (bool)$p['hand'],
            'joinedAt' => $p['joinedAt'],
        ];
    }
    usort($out, static fn($a, $b) => $a['joinedAt'] <=> $b['joinedAt']);
    return $out;
}

$raw = file_get_contents('php://input');
$body = $raw ? json_decode($raw, true) : null;
if (!is_array($body)) {
    respond(['ok' => false, 'error' => 'Invalid JSON body'], 400);
}

$action = (string)($body['action'] ?? '');
$code = clean_code((string)($body['room'] ?? ''));
$me = clean_id((string)($body['clientId'] ?? ''));
if ($code === null) {
    respond(['ok' => false, 'error' => 'Invalid room code'], 400);
}
if ($me === null) {
    respond(['ok' => false, 'error' => 'Invalid client id'], 400);
}

$allowedEvents = ['chat', 'reaction', 'hand', 'caption', 'screen'];

try {
    switch ($action) {
        case 'join':
            $name = clean_name((string)($body['name'] ?? ''));
            $mic = !empty($body['mic']);
            $cam = !empty($body['cam']);
            $res = with_room($code, function (array &$room) use ($me, $name, $mic, $cam) {
                cleanup_stale($room);
                $existing = isset($room['participants'][$me]);
                $room['participants'][$me] = [
                    'name' => $name,
                    'mic' => $mic,
                    'cam' => $cam,
                    'screen' => false,
                    'hand' => false,
                    'joinedAt' => $existing ? $room['participants'][$me]['joinedAt'] : microtime(true),
                    'lastSeen' => time(),
                ];
                $room['signals'][$me] = [];
                // Only events after this point are relevant to the new participant.
                $since = $room['nextEventId'] - 1;
                add_event($room, 'user_joined', $me, ['name' => $name]);
                return ['participants' => public_participants($room), 'since' => $since + 1];
            });
            respond(['ok' => true] + $res);

        case 'heartbeat':
            $since = (int)($body['since'] ?? 0);
            $state = is_array($body['state'] ?? null) ? $body['state'] : [];
            $res = with_room($code, function (array &$room) use ($me, $since, $state) {
                if (!isset($room['participants'][$me])) {
                    cleanup_stale($room);
                    return ['gone' => true];
                }
                $p = &$room['participants'][$me];
                $p['lastSeen'] = time();
                foreach (['mic', 'cam', 'screen', 'hand'] as $k) {
                    if (array_key_exists($k, $state)) {
                        $p[$k] = (bool)$state[$k];
                    }
                }
                unset($p);
                cleanup_stale($room);

                $signals = $room['signals'][$me] ?? [];
                $room['signals'][$me] = [];

                $events = [];
                $last = $since;
                foreach ($room['events'] as $ev) {
                    if ($ev['id'] >= $since) {
                        $events[] = $ev;
                        $last = max($last, $ev['id'] + 1);
                    }
                }
                if ($last < $since) {
                    $last = $since;
                }
                return [
                    'gone' => false,
                    'participants' => public_participants($room),
                    'signals' => $signals,
                    'events' => $events,
                    'since' => max($last, $since),
                ];
            });
            if (!empty($res['gone'])) {
                respond(['ok' => true, 'gone' => true]);
            }
            respond(['ok' => true] + $res);

        case 'signal':
            $to = clean_id((string)($body['to'] ?? ''));
            $type = (string)($body['type'] ?? '');
            if ($to === null || !in_array($type, ['offer', 'answer', 'candidate'], true)) {
                respond(['ok' => false, 'error' => 'Invalid signal'], 400);
            }
            $payload = $body['payload'] ?? null;
            if (!is_array($payload) || strlen(json_encode($payload)) > 65536) {
                respond(['ok' => false, 'error' => 'Invalid payload'], 400);
            }
            $delivered = with_room($code, function (array &$room) use ($me, $to, $type, $payload) {
                if (!isset($room['participants'][$me]) || !isset($room['participants'][$to])) {
                    return false;
                }
                $queue = $room['signals'][$to] ?? [];
                $queue[] = ['from' => $me, 'type' => $type, 'payload' => $payload, 'time' => microtime(true)];
                if (count($queue) > MAX_QUEUE) {
                    $queue = array_slice($queue, -MAX_QUEUE);
                }
                $room['signals'][$to] = $queue;
                return true;
            });
            respond(['ok' => true, 'delivered' => $delivered]);

        case 'event':
            $type = (string)($body['type'] ?? '');
            if (!in_array($type, $allowedEvents, true)) {
                respond(['ok' => false, 'error' => 'Invalid event type'], 400);
            }
            $data = is_array($body['data'] ?? null) ? $body['data'] : [];
            if (strlen(json_encode($data)) > 8192) {
                respond(['ok' => false, 'error' => 'Event too large'], 400);
            }
            // Sanitize known fields
            foreach (['text', 'emoji'] as $k) {
                if (isset($data[$k])) {
                    $data[$k] = mb_substr(strip_tags((string)$data[$k]), 0, 2000);
                }
            }
            $ok = with_room($code, function (array &$room) use ($me, $type, $data) {
                if (!isset($room['participants'][$me])) {
                    return false;
                }
                $data['name'] = $room['participants'][$me]['name'];
                if ($type === 'hand') {
                    $room['participants'][$me]['hand'] = !empty($data['raised']);
                } elseif ($type === 'screen') {
                    $room['participants'][$me]['screen'] = !empty($data['sharing']);
                }
                add_event($room, $type, $me, $data);
                return true;
            });
            respond(['ok' => $ok]);

        case 'leave':
            with_room($code, function (array &$room) use ($me) {
                remove_participant($room, $me, 'left');
                cleanup_stale($room);
            });
            respond(['ok' => true]);

        default:
            respond(['ok' => false, 'error' => 'Unknown action'], 400);
    }
} catch (Throwable $e) {
    respond(['ok' => false, 'error' => 'Server error'], 500);
}

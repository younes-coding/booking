<?php
// Config/security.php
// Core security utilities: hardened sessions, CSRF, rate limiting, upload validation, headers

function isHttpsRequest(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') {
        return true;
    }
    return isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443;
}

function sendSecurityHeaders(): void
{
    if (headers_sent()) {
        return;
    }
    header('X-Frame-Options: SAMEORIGIN');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
    header('X-XSS-Protection: 1; mode=block');
}

function startSecureSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    @ini_set('session.use_strict_mode', '1');
    @ini_set('session.use_only_cookies', '1');
    @ini_set('session.cookie_httponly', '1');

    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => isHttpsRequest(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();

    $now = time();
    // 2-hour idle timeout for logged-in sessions
    if (!empty($_SESSION['user_id']) && !empty($_SESSION['_last_activity']) && ($now - (int)$_SESSION['_last_activity']) > 7200) {
        session_unset();
        session_destroy();
        session_start();
    }
    $_SESSION['_last_activity'] = $now;

    // Periodic session ID rotation every 30 minutes
    if (empty($_SESSION['_created_at'])) {
        $_SESSION['_created_at'] = $now;
    } elseif (($now - (int)$_SESSION['_created_at']) > 1800) {
        session_regenerate_id(true);
        $_SESSION['_created_at'] = $now;
    }
}

function getCsrfToken(): string
{
    startSecureSession();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCsrfToken(?string $token): bool
{
    startSecureSession();
    if (empty($_SESSION['csrf_token']) || !is_string($token) || $token === '') {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

function getClientIp(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}

function verifySameOrigin(): bool
{
    $host = $_SERVER['HTTP_HOST'] ?? '';
    if ($host === '') {
        return true;
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $parsedHost = parse_url($origin, PHP_URL_HOST);
        $parsedPort = parse_url($origin, PHP_URL_PORT);
        $originHost = $parsedPort ? "{$parsedHost}:{$parsedPort}" : $parsedHost;
        return strcasecmp((string)$originHost, $host) === 0;
    }

    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    if ($referer !== '') {
        $parsedHost = parse_url($referer, PHP_URL_HOST);
        $parsedPort = parse_url($referer, PHP_URL_PORT);
        $refHost = $parsedPort ? "{$parsedHost}:{$parsedPort}" : $parsedHost;
        return strcasecmp((string)$refHost, $host) === 0;
    }

    return true;
}

/**
 * Sliding-window rate limiter. Returns true if allowed, false if limit exceeded.
 */
function checkRateLimit(string $bucket, string $identifier, int $maxAttempts, int $windowSeconds, bool $recordAttempt = true): bool
{
    $now = time();
    $dir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'lw_ratelimit';

    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }

    if (is_dir($dir) && is_writable($dir)) {
        $file = $dir . DIRECTORY_SEPARATOR . hash('sha256', $bucket . '|' . $identifier) . '.json';
        $attempts = [];
        if (file_exists($file)) {
            $raw = @file_get_contents($file);
            $decoded = json_decode((string)$raw, true);
            if (is_array($decoded)) {
                $attempts = array_values(array_filter($decoded, fn($ts) => is_int($ts) && ($now - $ts) < $windowSeconds));
            }
        }
        if (count($attempts) >= $maxAttempts) {
            return false;
        }
        if ($recordAttempt) {
            $attempts[] = $now;
            @file_put_contents($file, json_encode($attempts), LOCK_EX);
        }
        return true;
    }

    // Fallback to session-based rate limit if temp directory isn't writable
    startSecureSession();
    $sessKey = '_rl_' . md5($bucket . '|' . $identifier);
    $attempts = $_SESSION[$sessKey] ?? [];
    $attempts = array_values(array_filter($attempts, fn($ts) => is_int($ts) && ($now - $ts) < $windowSeconds));
    if (count($attempts) >= $maxAttempts) {
        $_SESSION[$sessKey] = $attempts;
        return false;
    }
    if ($recordAttempt) {
        $attempts[] = $now;
        $_SESSION[$sessKey] = $attempts;
    }
    return true;
}

function clearRateLimit(string $bucket, string $identifier): void
{
    $dir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'lw_ratelimit';
    $file = $dir . DIRECTORY_SEPARATOR . hash('sha256', $bucket . '|' . $identifier) . '.json';
    if (file_exists($file)) {
        @unlink($file);
    }
    startSecureSession();
    unset($_SESSION['_rl_' . md5($bucket . '|' . $identifier)]);
}

function isValidDateYmd(string $date): bool
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return false;
    }
    $dt = DateTime::createFromFormat('Y-m-d', $date);
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

/**
 * Strictly validates an uploaded image file and saves it with a random filename.
 * Returns the saved basename on success, or throws RuntimeException on invalid file.
 */
function validateAndSaveImage(array $file, string $uploadDir, int $maxBytes = 5242880): string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('فشل رفع الصورة.');
    }

    $tmpPath = $file['tmp_name'] ?? '';
    if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
        throw new RuntimeException('ملف غير صالح.');
    }

    $size = (int)($file['size'] ?? 0);
    if ($size <= 0 || $size > $maxBytes) {
        throw new RuntimeException('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.');
    }

    $mimeMap = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    $mime = '';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo) {
            $mime = (string)finfo_file($finfo, $tmpPath);
            finfo_close($finfo);
        }
    }

    $imgInfo = @getimagesize($tmpPath);
    if ($imgInfo === false || empty($imgInfo['mime'])) {
        throw new RuntimeException('الملف المرفوع ليس صورة صالحة.');
    }
    if ($mime === '') {
        $mime = $imgInfo['mime'];
    }

    if (!isset($mimeMap[$mime]) || !isset($mimeMap[$imgInfo['mime']])) {
        throw new RuntimeException('يُسمح فقط بصور JPG أو PNG أو WEBP.');
    }

    $safeExt  = $mimeMap[$mime];
    $fileName = bin2hex(random_bytes(12)) . '.' . $safeExt;
    $dest     = rtrim($uploadDir, '/\\') . DIRECTORY_SEPARATOR . $fileName;

    if (!move_uploaded_file($tmpPath, $dest)) {
        throw new RuntimeException('تعذر حفظ الصورة على الخادم.');
    }

    return $fileName;
}

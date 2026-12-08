<?php
// api/bootstrap.php
require_once __DIR__ . '/../Config/auth_check.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

set_exception_handler(function (Throwable $e): void {
    error_log('API Uncaught Exception: ' . $e->getMessage());
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['success' => false, 'message' => 'حدث خطأ داخلي في الخادم.'], JSON_UNESCAPED_UNICODE);
    exit;
});

function jsonResponse(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getRequestData(): array
{
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        if (strlen($raw) > 1048576) {
            jsonResponse(['success' => false, 'message' => 'حجم الطلب كبير جداً.'], 413);
        }
        $decoded = json_decode($raw, true);
        $cached = is_array($decoded) ? $decoded : [];
        return $cached;
    }
    $cached = $_POST;
    return $cached;
}

function requireCsrfAndOrigin(?array $bodyData = null): void
{
    if (!verifySameOrigin()) {
        jsonResponse(['success' => false, 'message' => 'طلب مرفوض (مصدر غير موثوق).'], 403);
    }
    $data = $bodyData ?? getRequestData();
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? $data['csrf_token'] ?? $_POST['csrf_token'] ?? '';
    if (!verifyCsrfToken(is_string($token) ? $token : '')) {
        jsonResponse([
            'success' => false,
            'code'    => 'CSRF_INVALID',
            'message' => 'انتهت صلاحية جلسة الأمان، يرجى تحديث الصفحة والمحاولة مجدداً.',
        ], 403);
    }
}

function getDb(): PDO
{
    static $pdoInstance = null;
    if ($pdoInstance !== null) {
        return $pdoInstance;
    }
    require_once __DIR__ . '/../Config/connexion.php';
    /** @var PDO $pdo */
    $pdoInstance = $pdo;
    return $pdoInstance;
}

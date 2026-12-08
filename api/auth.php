<?php
// api/auth.php
require_once __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $csrfToken = getCsrfToken();
    if (isLoggedIn()) {
        jsonResponse([
            'loggedIn'  => true,
            'csrfToken' => $csrfToken,
            'user'      => [
                'id'    => (int)$_SESSION['user_id'],
                'name'  => $_SESSION['user_name'] ?? '',
                'email' => $_SESSION['user_email'] ?? '',
                'role'  => $_SESSION['user_role'] ?? 'user',
            ],
        ]);
    }
    jsonResponse(['loggedIn' => false, 'user' => null, 'csrfToken' => $csrfToken]);
}

if ($method !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$data   = getRequestData();
requireCsrfAndOrigin($data);
$action = $data['action'] ?? '';

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }
    session_destroy();
    startSecureSession();
    $newCsrf = getCsrfToken();
    jsonResponse(['success' => true, 'csrfToken' => $newCsrf]);
}

$pdo = getDb();

if ($action === 'login') {
    $email = trim((string)($data['email'] ?? ''));
    $pass  = (string)($data['password'] ?? '');

    if ($email === '' || $pass === '') {
        jsonResponse(['success' => false, 'message' => 'يرجى ملء جميع الحقول المطلوبة.'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) > 128) {
        jsonResponse(['success' => false, 'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'], 401);
    }

    $rlKey = getClientIp() . '|' . mb_strtolower($email);
    if (!checkRateLimit('login', $rlKey, 5, 900, false)) {
        jsonResponse(['success' => false, 'message' => 'تم تجاوز عدد محاولات الدخول. يرجى الانتظار 15 دقيقة.'], 429);
    }

    $stmt = $pdo->prepare("SELECT id, first_name, last_name, password, role FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user && password_verify($pass, $user['password'])) {
        clearRateLimit('login', $rlKey);
        session_regenerate_id(true);
        $_SESSION['user_id']        = $user['id'];
        $_SESSION['user_name']      = $user['first_name'] . ' ' . $user['last_name'];
        $_SESSION['user_email']     = $email;
        $_SESSION['user_role']      = $user['role'];
        $_SESSION['_created_at']    = time();
        $_SESSION['_last_activity'] = time();
        $_SESSION['csrf_token']     = bin2hex(random_bytes(32));

        jsonResponse([
            'success'   => true,
            'csrfToken' => $_SESSION['csrf_token'],
            'user'      => [
                'id'    => (int)$user['id'],
                'name'  => $_SESSION['user_name'],
                'email' => $email,
                'role'  => $user['role'],
            ],
        ]);
    }

    checkRateLimit('login', $rlKey, 5, 900, true);
    jsonResponse(['success' => false, 'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'], 401);
}

if ($action === 'register') {
    if (!checkRateLimit('register', getClientIp(), 5, 3600, true)) {
        jsonResponse(['success' => false, 'message' => 'تم تجاوز الحد المسموح لإنشاء الحسابات. حاول لاحقاً.'], 429);
    }

    $firstName = trim((string)($data['first_name'] ?? ''));
    $lastName  = trim((string)($data['last_name'] ?? ''));
    $email     = trim((string)($data['email'] ?? ''));
    $phone     = trim((string)($data['phone'] ?? ''));
    $pass      = (string)($data['password'] ?? '');
    $passConf  = (string)($data['password_confirm'] ?? '');

    if ($firstName === '' || $lastName === '' || $email === '' || $pass === '') {
        jsonResponse(['success' => false, 'message' => 'يرجى ملء جميع الحقول المطلوبة.'], 400);
    }
    if (mb_strlen($firstName) > 60 || mb_strlen($lastName) > 60 || mb_strlen($phone) > 30 || mb_strlen($email) > 150) {
        jsonResponse(['success' => false, 'message' => 'تجاوزت بعض الحقول الطول المسموح به.'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['success' => false, 'message' => 'البريد الإلكتروني غير صالح.'], 400);
    }
    if (strlen($pass) < 8 || strlen($pass) > 128) {
        jsonResponse(['success' => false, 'message' => 'كلمة المرور يجب أن تكون بين 8 و 128 حرفاً.'], 400);
    }
    if ($pass !== $passConf) {
        jsonResponse(['success' => false, 'message' => 'كلمتا المرور غير متطابقتين.'], 400);
    }

    $check = $pdo->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    $check->execute([$email]);
    if ($check->fetch()) {
        jsonResponse(['success' => false, 'message' => 'هذا البريد الإلكتروني مسجل مسبقاً.'], 409);
    }

    $hashed = password_hash($pass, PASSWORD_BCRYPT, ['cost' => 12]);
    $ins = $pdo->prepare(
        "INSERT INTO users (first_name, last_name, email, phone, password, role) VALUES (?, ?, ?, ?, ?, 'user')"
    );
    $ins->execute([$firstName, $lastName, $email, $phone, $hashed]);

    $newId = (int)$pdo->lastInsertId();
    session_regenerate_id(true);
    $_SESSION['user_id']        = $newId;
    $_SESSION['user_name']      = "$firstName $lastName";
    $_SESSION['user_email']     = $email;
    $_SESSION['user_role']      = 'user';
    $_SESSION['_created_at']    = time();
    $_SESSION['_last_activity'] = time();
    $_SESSION['csrf_token']     = bin2hex(random_bytes(32));

    jsonResponse([
        'success'   => true,
        'csrfToken' => $_SESSION['csrf_token'],
        'user'      => [
            'id'    => $newId,
            'name'  => $_SESSION['user_name'],
            'email' => $email,
            'role'  => 'user',
        ],
    ], 201);
}

jsonResponse(['success' => false, 'message' => 'إجراء غير صالح'], 400);

<?php
// api/auth.php
require_once __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (isLoggedIn()) {
        jsonResponse([
            'loggedIn' => true,
            'user' => [
                'id'    => (int)$_SESSION['user_id'],
                'name'  => $_SESSION['user_name'] ?? '',
                'email' => $_SESSION['user_email'] ?? '',
                'role'  => $_SESSION['user_role'] ?? 'user',
            ],
        ]);
    }
    jsonResponse(['loggedIn' => false, 'user' => null]);
}

if ($method !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$data   = getRequestData();
$action = $data['action'] ?? '';

if ($action === 'logout') {
    session_unset();
    session_destroy();
    jsonResponse(['success' => true]);
}

$pdo = getDb();

if ($action === 'login') {
    $email = trim($data['email'] ?? '');
    $pass  = $data['password'] ?? '';

    if ($email === '' || $pass === '') {
        jsonResponse(['success' => false, 'message' => 'يرجى ملء جميع الحقول المطلوبة.'], 400);
    }

    $stmt = $pdo->prepare("SELECT id, first_name, last_name, password, role FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user && password_verify($pass, $user['password'])) {
        $_SESSION['user_id']    = $user['id'];
        $_SESSION['user_name']  = $user['first_name'] . ' ' . $user['last_name'];
        $_SESSION['user_email'] = $email;
        $_SESSION['user_role']  = $user['role'];
        session_regenerate_id(true);

        jsonResponse([
            'success' => true,
            'user' => [
                'id'    => (int)$user['id'],
                'name'  => $_SESSION['user_name'],
                'email' => $email,
                'role'  => $user['role'],
            ],
        ]);
    }

    jsonResponse(['success' => false, 'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'], 401);
}

if ($action === 'register') {
    $firstName = trim($data['first_name'] ?? '');
    $lastName  = trim($data['last_name'] ?? '');
    $email     = trim($data['email'] ?? '');
    $phone     = trim($data['phone'] ?? '');
    $pass      = $data['password'] ?? '';
    $passConf  = $data['password_confirm'] ?? '';

    if ($firstName === '' || $lastName === '' || $email === '' || $pass === '') {
        jsonResponse(['success' => false, 'message' => 'يرجى ملء جميع الحقول المطلوبة.'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['success' => false, 'message' => 'البريد الإلكتروني غير صالح.'], 400);
    }
    if (strlen($pass) < 8) {
        jsonResponse(['success' => false, 'message' => 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.'], 400);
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
    $_SESSION['user_id']    = $newId;
    $_SESSION['user_name']  = "$firstName $lastName";
    $_SESSION['user_email'] = $email;
    $_SESSION['user_role']  = 'user';
    session_regenerate_id(true);

    jsonResponse([
        'success' => true,
        'user' => [
            'id'    => $newId,
            'name'  => $_SESSION['user_name'],
            'email' => $email,
            'role'  => 'user',
        ],
    ], 201);
}

jsonResponse(['success' => false, 'message' => 'إجراء غير صالح'], 400);

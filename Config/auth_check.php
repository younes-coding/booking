<?php
// Config/auth_check.php
require_once __DIR__ . '/security.php';

sendSecurityHeaders();
startSecureSession();

if (!defined('BASE_URL')) {
    define('BASE_URL', '');
}

function requireLogin(?string $redirectTo = null): void
{
    if (empty($_SESSION['user_id'])) {
        $redirect = $redirectTo ?? BASE_URL . '/login.php';
        header('Location: ' . $redirect);
        exit;
    }
}

function requireAdmin(?string $redirectTo = null): void
{
    requireLogin($redirectTo);
    if (($_SESSION['user_role'] ?? '') !== 'admin') {
        header('Location: ' . BASE_URL . '/index.php');
        exit;
    }
}

function isLoggedIn(): bool
{
    return !empty($_SESSION['user_id']);
}

function isAdmin(): bool
{
    return isLoggedIn() && ($_SESSION['user_role'] ?? '') === 'admin';
}

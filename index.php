<?php
// index.php — Entry point serving the React Luxury Wedding SPA
$spaIndex = __DIR__ . '/index.html';
if (file_exists($spaIndex)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($spaIndex);
    exit;
}
http_response_code(503);
echo 'Frontend build not found. Run npm run build inside frontend/.';

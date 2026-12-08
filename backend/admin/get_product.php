<?php
require_once("../../Config/auth_check.php");
requireAdmin('../../login.php');
require_once("../../Config/connexion.php");

header('Content-Type: application/json; charset=utf-8');

if (isset($_GET['id'])) {
    $id = intval($_GET['id']);
    try {
        $sql = "SELECT id, name, category, price, quantity, description, image, featured FROM products WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($product) {
            $sqlFeatures = "SELECT feature_text FROM features WHERE product_id = ?";
            $stmtFeatures = $pdo->prepare($sqlFeatures);
            $stmtFeatures->execute([$id]);
            $product['features'] = $stmtFeatures->fetchAll(PDO::FETCH_COLUMN);
            echo json_encode($product, JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'المنتج غير موجود'], JSON_UNESCAPED_UNICODE);
        }
    } catch (Exception $e) {
        error_log('get_product error: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'حدث خطأ في الخادم'], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(400);
    echo json_encode(['error' => 'معرّف المنتج غير محدد'], JSON_UNESCAPED_UNICODE);
}

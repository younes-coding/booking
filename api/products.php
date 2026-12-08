<?php
// api/products.php
require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Cache-Control: public, max-age=60');
}

$pdo = getDb();

if (isset($_GET['id'])) {
    $id = intval($_GET['id']);
    if ($id <= 0) {
        jsonResponse(['error' => 'معرف المنتج غير صالح'], 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$product) {
        jsonResponse(['error' => 'المنتج غير موجود'], 404);
    }

    $stmtFeatures = $pdo->prepare("SELECT feature_text FROM features WHERE product_id = ?");
    $stmtFeatures->execute([$id]);
    $features = $stmtFeatures->fetchAll(PDO::FETCH_COLUMN);

    $product['id']       = (int)$product['id'];
    $product['price']    = (float)$product['price'];
    $product['quantity'] = (int)$product['quantity'];
    $product['featured'] = (int)$product['featured'];
    $product['image']    = !empty($product['image']) ? basename($product['image']) : 'table.jfif';
    $product['features'] = $features;

    jsonResponse(['product' => $product]);
}

$featuredOnly = isset($_GET['featured']) && $_GET['featured'] === '1';
$sql = $featuredOnly
    ? "SELECT * FROM products WHERE featured = 1 ORDER BY id DESC"
    : "SELECT * FROM products ORDER BY id DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute();
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

$products = array_map(function ($p) {
    return [
        'id'          => (int)$p['id'],
        'name'        => $p['name'],
        'description' => $p['description'],
        'price'       => (float)$p['price'],
        'image'       => !empty($p['image']) ? basename($p['image']) : 'table.jfif',
        'category'    => $p['category'],
        'quantity'    => (int)$p['quantity'],
        'featured'    => (int)$p['featured'],
    ];
}, $rows);

jsonResponse(['products' => $products]);

<?php
// api/admin.php
require_once __DIR__ . '/bootstrap.php';

if (!isLoggedIn()) {
    jsonResponse(['success' => false, 'message' => 'يرجى تسجيل الدخول'], 401);
}
if (!isAdmin()) {
    jsonResponse(['success' => false, 'message' => 'غير مصرح لك بالوصول'], 403);
}

$pdo    = getDb();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $resource = $_GET['resource'] ?? 'products';

    if ($resource === 'products') {
        $stmt = $pdo->prepare("SELECT * FROM products ORDER BY id DESC");
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $featStmt = $pdo->prepare("SELECT feature_text FROM features WHERE product_id = ?");
        $products = [];
        foreach ($rows as $p) {
            $featStmt->execute([$p['id']]);
            $products[] = [
                'id'          => (int)$p['id'],
                'name'        => $p['name'],
                'description' => $p['description'],
                'price'       => (float)$p['price'],
                'image'       => !empty($p['image']) ? basename($p['image']) : 'table.jfif',
                'category'    => $p['category'],
                'quantity'    => (int)$p['quantity'],
                'featured'    => (int)$p['featured'],
                'features'    => $featStmt->fetchAll(PDO::FETCH_COLUMN),
            ];
        }
        jsonResponse(['products' => $products]);
    }

    if ($resource === 'bookings') {
        $stmt = $pdo->query("
            SELECT b.id, b.customer_name, b.phone, b.address, b.event_date,
                   b.start_date, b.end_date, b.quantity, b.total_amount,
                   b.status, b.notes, b.created_at,
                   p.image AS product_image, p.name AS product_name
            FROM bookings b
            LEFT JOIN products p ON p.id = b.product_id
            ORDER BY b.id DESC
        ");
        $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($bookings as &$b) {
            $b['id']            = (int)$b['id'];
            $b['quantity']      = (int)$b['quantity'];
            $b['total_amount']  = (float)$b['total_amount'];
            $b['product_image'] = !empty($b['product_image']) ? basename($b['product_image']) : '';
        }

        $stats = ['total' => count($bookings), 'confirmed' => 0, 'pending' => 0, 'cancelled' => 0];
        foreach ($bookings as $b) {
            if (isset($stats[$b['status']])) {
                $stats[$b['status']]++;
            }
        }

        jsonResponse(['bookings' => $bookings, 'stats' => $stats]);
    }

    jsonResponse(['success' => false, 'message' => 'مورد غير معروف'], 400);
}

if ($method === 'POST') {
    $data = getRequestData();
    requireCsrfAndOrigin($data);

    $action = $_GET['action'] ?? $_POST['action'] ?? ($data['action'] ?? '');

    if ($action === 'save_product') {
        $id          = isset($_POST['id']) && $_POST['id'] !== '' ? intval($_POST['id']) : null;
        $name        = trim((string)($_POST['name'] ?? ''));
        $category    = trim((string)($_POST['category'] ?? ''));
        $price       = floatval($_POST['price'] ?? -1);
        $stock       = intval($_POST['stock'] ?? -1);
        $description = trim((string)($_POST['description'] ?? ''));
        $featured    = isset($_POST['featured']) && ($_POST['featured'] === '1' || $_POST['featured'] === 'true') ? 1 : 0;

        $allowedCategories = ['الخيام', 'الكراسي', 'الطاولات', 'الديكورات', 'الإضاءة', 'الأثاث'];

        if (
            $name === '' ||
            mb_strlen($name) > 150 ||
            !in_array($category, $allowedCategories, true) ||
            $price < 0 || $price > 10000000 ||
            $stock < 0 || $stock > 100000 ||
            mb_strlen($description) > 2000
        ) {
            jsonResponse(['success' => false, 'message' => 'بيانات المنتج غير صحيحة'], 400);
        }

        $uploadDir    = __DIR__ . '/../images/';
        $newImagePath = null;

        if (isset($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            try {
                $savedFile    = validateAndSaveImage($_FILES['image'], $uploadDir);
                $newImagePath = '../../images/' . $savedFile;
            } catch (RuntimeException $ex) {
                jsonResponse(['success' => false, 'message' => $ex->getMessage()], 400);
            }
        }

        $features = $_POST['features'] ?? [];
        if (is_string($features)) {
            $decoded  = json_decode($features, true);
            $features = is_array($decoded) ? $decoded : [];
        }

        if ($id) {
            $stmtOld = $pdo->prepare("SELECT image FROM products WHERE id = ?");
            $stmtOld->execute([$id]);
            $old = $stmtOld->fetch(PDO::FETCH_ASSOC);
            if (!$old) {
                jsonResponse(['success' => false, 'message' => 'المنتج غير موجود'], 404);
            }
            $imagePath = $newImagePath ?? $old['image'];

            $stmt = $pdo->prepare("
                UPDATE products
                SET name = ?, description = ?, price = ?, image = ?, category = ?, quantity = ?, featured = ?
                WHERE id = ?
            ");
            $stmt->execute([$name, $description, $price, $imagePath, $category, $stock, $featured, $id]);

            $pdo->prepare("DELETE FROM features WHERE product_id = ?")->execute([$id]);
            $stmtFeat = $pdo->prepare("INSERT INTO features (product_id, feature_text) VALUES (?, ?)");
            foreach (array_slice((array)$features, 0, 10) as $f) {
                $f = trim((string)$f);
                if ($f !== '' && mb_strlen($f) <= 200) {
                    $stmtFeat->execute([$id, $f]);
                }
            }

            jsonResponse(['success' => true, 'message' => 'تم تحديث المنتج بنجاح', 'id' => $id]);
        } else {
            $imagePath = $newImagePath ?? '';
            $stmt = $pdo->prepare("
                INSERT INTO products (name, description, price, image, category, quantity, created_at, featured)
                VALUES (?, ?, ?, ?, ?, ?, NOW(), ?)
            ");
            $stmt->execute([$name, $description, $price, $imagePath, $category, $stock, $featured]);
            $newId = (int)$pdo->lastInsertId();

            $stmtFeat = $pdo->prepare("INSERT INTO features (product_id, feature_text) VALUES (?, ?)");
            foreach (array_slice((array)$features, 0, 10) as $f) {
                $f = trim((string)$f);
                if ($f !== '' && mb_strlen($f) <= 200) {
                    $stmtFeat->execute([$newId, $f]);
                }
            }

            jsonResponse(['success' => true, 'message' => 'تم إضافة المنتج بنجاح', 'id' => $newId], 201);
        }
    }

    if ($action === 'delete_product') {
        $id = intval($data['id'] ?? $_GET['id'] ?? 0);
        if ($id <= 0) {
            jsonResponse(['success' => false, 'message' => 'معرف غير صالح'], 400);
        }

        $stmt = $pdo->prepare("SELECT image FROM products WHERE id = ?");
        $stmt->execute([$id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        $pdo->prepare("DELETE FROM features WHERE product_id = ?")->execute([$id]);
        $pdo->prepare("DELETE FROM products WHERE id = ?")->execute([$id]);

        if ($product && !empty($product['image'])) {
            $imagesRoot = realpath(__DIR__ . '/../images');
            $imgFile    = realpath(__DIR__ . '/../images/' . basename($product['image']));
            if ($imagesRoot && $imgFile && str_starts_with($imgFile, $imagesRoot . DIRECTORY_SEPARATOR) && is_file($imgFile)) {
                @unlink($imgFile);
            }
        }

        jsonResponse(['success' => true, 'message' => 'تم حذف المنتج بنجاح']);
    }

    if ($action === 'update_booking_status') {
        $id      = intval($data['id'] ?? 0);
        $status  = trim((string)($data['status'] ?? ''));
        $allowed = ['pending', 'confirmed', 'cancelled'];

        if ($id <= 0 || !in_array($status, $allowed, true)) {
            jsonResponse(['success' => false, 'message' => 'بيانات غير صالحة'], 400);
        }

        $stmt = $pdo->prepare("UPDATE bookings SET status = ? WHERE id = ?");
        $stmt->execute([$status, $id]);
        jsonResponse(['success' => true, 'message' => 'تم تحديث الحالة بنجاح']);
    }
}

jsonResponse(['success' => false, 'message' => 'طلب غير صالح'], 400);

<?php
// api/bookings.php
require_once __DIR__ . '/bootstrap.php';

$pdo    = getDb();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? $_POST['action'] ?? '';

if ($method === 'GET' && $action === 'my') {
    if (!isLoggedIn()) {
        jsonResponse(['error' => 'يرجى تسجيل الدخول أولاً'], 401);
    }

    $stmt = $pdo->prepare("
        SELECT b.id, b.product_id, b.customer_name, b.phone, b.event_date,
               b.start_date, b.end_date, b.quantity, b.total_amount, b.status,
               b.notes, b.created_at,
               p.name AS product_name, p.image AS product_image, p.category
        FROM bookings b
        LEFT JOIN products p ON p.id = b.product_id
        WHERE b.user_id = ?
        ORDER BY b.id DESC
    ");
    $stmt->execute([$_SESSION['user_id']]);
    $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($bookings as &$b) {
        $b['id']            = (int)$b['id'];
        $b['product_id']    = (int)$b['product_id'];
        $b['quantity']      = (int)$b['quantity'];
        $b['total_amount']  = (float)$b['total_amount'];
        $b['product_image'] = !empty($b['product_image']) ? basename($b['product_image']) : '';
    }

    $stats = [
        'total'     => count($bookings),
        'confirmed' => count(array_filter($bookings, fn($b) => $b['status'] === 'confirmed')),
        'pending'   => count(array_filter($bookings, fn($b) => $b['status'] === 'pending')),
        'cancelled' => count(array_filter($bookings, fn($b) => $b['status'] === 'cancelled')),
    ];

    jsonResponse(['bookings' => $bookings, 'stats' => $stats]);
}

if ($method === 'GET' && $action === 'check_availability') {
    $productId = intval($_GET['product_id'] ?? 0);
    $startDate = trim((string)($_GET['start_date'] ?? ''));
    $endDate   = trim((string)($_GET['end_date'] ?? ''));

    if (!$productId || !isValidDateYmd($startDate) || !isValidDateYmd($endDate)) {
        jsonResponse(['error' => 'بيانات غير صالحة'], 400);
    }

    $stmtStock = $pdo->prepare("SELECT quantity FROM products WHERE id = ?");
    $stmtStock->execute([$productId]);
    $totalStock = (int)($stmtStock->fetchColumn() ?? 0);

    $stmtBooked = $pdo->prepare("
        SELECT COALESCE(SUM(quantity), 0)
        FROM bookings
        WHERE product_id = ?
          AND status IN ('pending', 'confirmed')
          AND start_date <= ?
          AND end_date >= ?
    ");
    $stmtBooked->execute([$productId, $endDate, $startDate]);
    $bookedQty = (int)$stmtBooked->fetchColumn();
    $available = max(0, $totalStock - $bookedQty);

    jsonResponse([
        'total'     => $totalStock,
        'booked'    => $bookedQty,
        'available' => $available,
    ]);
}

if ($method === 'GET' && isset($_GET['product_id'])) {
    $productId = intval($_GET['product_id']);
    if ($productId <= 0) {
        jsonResponse(['bookedDates' => []]);
    }

    $stmtStock = $pdo->prepare("SELECT quantity FROM products WHERE id = ?");
    $stmtStock->execute([$productId]);
    $totalStock = (int)$stmtStock->fetchColumn();

    $stmt = $pdo->prepare("
        SELECT start_date, end_date, quantity
        FROM bookings
        WHERE product_id = ?
          AND status IN ('pending', 'confirmed')
    ");
    $stmt->execute([$productId]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $dailyBooked = [];
    foreach ($rows as $b) {
        if (!isValidDateYmd($b['start_date']) || !isValidDateYmd($b['end_date'])) {
            continue;
        }
        $start = new DateTime($b['start_date']);
        $end   = new DateTime($b['end_date']);
        for ($date = clone $start; $date <= $end; $date->modify('+1 day')) {
            $ds = $date->format('Y-m-d');
            $dailyBooked[$ds] = ($dailyBooked[$ds] ?? 0) + (int)$b['quantity'];
        }
    }

    $bookedDates = [];
    foreach ($dailyBooked as $ds => $qty) {
        if ($totalStock > 0 && $qty >= $totalStock) {
            $bookedDates[] = $ds;
        }
    }

    jsonResponse(['bookedDates' => $bookedDates, 'totalStock' => $totalStock]);
}

if ($method === 'POST') {
    $data   = getRequestData();
    $action = $data['action'] ?? $action;

    if ($action === 'check_date') {
        $productId = intval($data['product_id'] ?? 0);
        $startDate = trim((string)($data['start_date'] ?? ''));
        $endDate   = trim((string)($data['end_date'] ?? ''));

        if (!$productId || !isValidDateYmd($startDate) || !isValidDateYmd($endDate)) {
            jsonResponse(['status' => 'error', 'message' => 'بيانات التاريخ غير صالحة'], 400);
        }

        $stmtStock = $pdo->prepare("SELECT quantity FROM products WHERE id = ?");
        $stmtStock->execute([$productId]);
        $totalStock = (int)$stmtStock->fetchColumn();

        if ($totalStock <= 0) {
            jsonResponse(['status' => 'taken', 'message' => 'هذا المنتج نفد من المخزون تماماً']);
        }

        $stmtBooked = $pdo->prepare("
            SELECT COALESCE(SUM(quantity), 0)
            FROM bookings
            WHERE product_id = ?
              AND status IN ('pending', 'confirmed')
              AND start_date <= ?
              AND end_date >= ?
        ");
        $stmtBooked->execute([$productId, $endDate, $startDate]);
        $bookedQty = (int)$stmtBooked->fetchColumn();

        if ($bookedQty >= $totalStock) {
            jsonResponse(['status' => 'taken', 'message' => 'هذه الفترة محجوزة بالكامل']);
        }

        jsonResponse([
            'status'    => 'available',
            'available' => $totalStock - $bookedQty,
            'message'   => 'الفترة متاحة',
        ]);
    }

    requireCsrfAndOrigin($data);

    if (!isLoggedIn()) {
        jsonResponse(['success' => false, 'message' => 'يرجى تسجيل الدخول لإتمام الحجز.'], 401);
    }

    if (!checkRateLimit('booking', getClientIp() . '|' . $_SESSION['user_id'], 10, 900, true)) {
        jsonResponse(['success' => false, 'message' => 'تم إرسال طلبات حجز كثيرة. يرجى الانتظار قليلاً.'], 429);
    }

    $pid       = intval($data['product_id'] ?? 0);
    $fullName  = trim((string)($data['full_name'] ?? ''));
    $phone     = trim((string)($data['phone'] ?? ''));
    $address   = trim((string)($data['address'] ?? ''));
    $eventDate = trim((string)($data['event_date'] ?? ''));
    $startDate = trim((string)($data['start_date'] ?? ''));
    $endDate   = trim((string)($data['end_date'] ?? ''));
    $qty       = max(1, intval($data['quantity'] ?? 1));
    $notes     = trim((string)($data['notes'] ?? ''));

    if ($pid <= 0 || $fullName === '' || $phone === '' || $address === '' || $startDate === '' || $endDate === '' || $eventDate === '') {
        jsonResponse(['success' => false, 'message' => 'يرجى ملء جميع الحقول المطلوبة.'], 400);
    }
    if (mb_strlen($fullName) > 120 || mb_strlen($phone) > 30 || mb_strlen($address) > 250 || mb_strlen($notes) > 1000) {
        jsonResponse(['success' => false, 'message' => 'تجاوزت بعض الحقول الحد الأقصى للطول.'], 400);
    }
    if (!isValidDateYmd($eventDate) || !isValidDateYmd($startDate) || !isValidDateYmd($endDate)) {
        jsonResponse(['success' => false, 'message' => 'صيغة التواريخ غير صالحة.'], 400);
    }
    $today = date('Y-m-d');
    if ($startDate < $today || $eventDate < $today) {
        jsonResponse(['success' => false, 'message' => 'لا يمكن اختيار تاريخ في الماضي.'], 400);
    }
    if ($endDate < $startDate) {
        jsonResponse(['success' => false, 'message' => 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية.'], 400);
    }

    $pdo->beginTransaction();
    try {
        $stmtStock = $pdo->prepare("SELECT name, quantity, price FROM products WHERE id = ? FOR UPDATE");
        $stmtStock->execute([$pid]);
        $prodData = $stmtStock->fetch(PDO::FETCH_ASSOC);

        if (!$prodData) {
            $pdo->rollBack();
            jsonResponse(['success' => false, 'message' => 'المنتج غير موجود.'], 404);
        }

        $totalStock = (int)$prodData['quantity'];
        $unitPrice  = (float)$prodData['price'];

        $stmtBooked = $pdo->prepare("
            SELECT COALESCE(SUM(quantity), 0)
            FROM bookings
            WHERE product_id = ?
              AND status IN ('pending', 'confirmed')
              AND start_date <= ?
              AND end_date >= ?
        ");
        $stmtBooked->execute([$pid, $endDate, $startDate]);
        $bookedQty = (int)$stmtBooked->fetchColumn();
        $available = $totalStock - $bookedQty;

        if ($qty > $available) {
            $pdo->rollBack();
            $msg = $available <= 0
                ? 'عذراً، هذا المنتج محجوز بالكامل في هذه الفترة.'
                : "الكمية المطلوبة غير متوفرة. المتاح حالياً في هذه الفترة: {$available}";
            jsonResponse(['success' => false, 'message' => $msg], 409);
        }

        $sDate = new DateTime($startDate);
        $eDate = new DateTime($endDate);
        $days  = max(1, (int)$sDate->diff($eDate)->days);
        $total = $unitPrice * $qty * $days;

        $ins = $pdo->prepare("
            INSERT INTO bookings
                (user_id, product_id, customer_name, phone, event_date,
                 start_date, end_date, quantity, total_amount, address, notes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        ");
        $ins->execute([
            $_SESSION['user_id'],
            $pid,
            $fullName,
            $phone,
            $eventDate,
            $startDate,
            $endDate,
            $qty,
            $total,
            $address,
            $notes,
        ]);

        $newBookingId = (int)$pdo->lastInsertId();
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    require_once __DIR__ . '/../Config/mailer.php';
    sendBookingNotificationToAdmin([
        'booking_id'    => $newBookingId,
        'customer_name' => $fullName,
        'phone'         => $phone,
        'address'       => $address,
        'product_name'  => $prodData['name'],
        'event_date'    => $eventDate,
        'start_date'    => $startDate,
        'end_date'      => $endDate,
        'quantity'      => $qty,
        'total_amount'  => $total,
        'notes'         => $notes,
    ]);

    jsonResponse([
        'success'      => true,
        'booking_id'   => $newBookingId,
        'total_amount' => $total,
    ], 201);
}

jsonResponse(['error' => 'طلب غير مدعوم'], 400);

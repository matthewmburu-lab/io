<?php


// Ensure config is loaded for JWT_SECRET
if (!defined('JWT_SECRET')) {
    @require_once __DIR__ . '/../config/config.php';
}

// Base64URL Encode (for JWT)

// Base64URL Encode (for JWT)
function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

// Base64URL Decode (for JWT)
function base64url_decode($data) {
    return base64_decode(strtr($data, '-_', '+/') . str_repeat('=', 4 - (strlen($data) % 4)));
}

// Enable CORS
function enableCORS() {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

// Require specific HTTP method
function requireMethod($method) {
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        sendResponse('error', 'Method not allowed', null, 405);
    }
}

// Get JSON input
function getJsonInput() {
    $input = json_decode(file_get_contents('php://input'), true);
    return $input ?: [];
}

// Send JSON response
function sendResponse($status, $message, $data = null, $code = 200) {
    http_response_code($code);
    echo json_encode([
        'status' => $status,
        'message' => $message,
        'data' => $data,
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    exit;
}

// ===== GENERATE JWT TOKEN =====
function generateToken($userId, $email, $userType) {
    $secret = JWT_SECRET;
    
    // Header
    $header = json_encode(['alg' => 'HS256', 'typ' => 'JWT']);
    $header = base64url_encode($header);
    
    // Payload
    $payload = json_encode([
        'user_id' => $userId,
        'email' => $email,
        'user_type' => $userType,
        'iat' => time()
    ]);
    $payload = base64url_encode($payload);
    
    // Signature
    $signature = hash_hmac('sha256', $header . "." . $payload, $secret, true);
    $signature = base64url_encode($signature);
    
    return $header . "." . $payload . "." . $signature;
}

// ===== VERIFY JWT TOKEN =====
function verifyToken($token) {
    if (empty($token)) {
        logError('Empty token');
        return null;
    }

    $parts = explode('.', $token);
    
    if (count($parts) !== 3) {
        logError('Invalid token parts count: ' . count($parts));
        return null;
    }

    $header = $parts[0];
    $payload = $parts[1];
    $signature = $parts[2];
    $secret = JWT_SECRET;

    // Verify signature
    $expectedSignature = base64url_encode(
        hash_hmac('sha256', $header . "." . $payload, $secret, true)
    );

    logError('Token signature check: expected=' . $expectedSignature . ', actual=' . $signature);

    if ($signature !== $expectedSignature) {
        logError('Signature verification failed');
        return null;
    }

    // Decode payload
    try {
        $decodedPayload = json_decode(base64url_decode($payload), true);
        logError('Token decoded successfully: ' . json_encode($decodedPayload));
        return $decodedPayload;
    } catch (Exception $e) {
        logError('Token decode error: ' . $e->getMessage());
        return null;
    }
}

// Require authentication
function requireAuth() {
    $headers = getallheaders();
    
    if (!isset($headers['Authorization'])) {
        sendResponse('error', 'Unauthorized: No token provided', null, 401);
    }
    
    $authHeader = $headers['Authorization'];
    
    if (!preg_match('/Bearer\s+(.+)/', $authHeader, $matches)) {
        sendResponse('error', 'Unauthorized: Invalid token format', null, 401);
    }
    
    $token = $matches[1];
    logError('Extracted token: ' . $token);
    
    $decoded = verifyToken($token);
    
    if (!$decoded) {
        sendResponse('error', 'Unauthorized: Invalid token', null, 401);
    }
    
    return $decoded;
}

// Get current user from token
function getCurrentUser() {
    $headers = getallheaders();
    
    if (!isset($headers['Authorization'])) {
        return null;
    }
    
    $authHeader = $headers['Authorization'];
    
    if (!preg_match('/Bearer\s+(.+)/', $authHeader, $matches)) {
        return null;
    }
    
    $token = $matches[1];
    return verifyToken($token);
}

// Escape database string
function escapeString($conn, $string) {
    return $conn->real_escape_string($string);
}

// Sanitize input
function sanitize($input) {
    return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
}

// Log errors
function logError($message) {
    $logFile = __DIR__ . '/../logs/error.log';
    @mkdir(dirname($logFile), 0755, true);
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($logFile, "[$timestamp] $message\n", FILE_APPEND);
}

// Hash password
function hashPassword($password) {
    return password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);
}

// Verify password
function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

?>
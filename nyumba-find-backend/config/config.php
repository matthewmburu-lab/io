<?php
define('APP_NAME', 'Nyumba Find');
define('APP_URL', 'http://localhost/nyumba-find');
define('API_URL', 'http://localhost/nyumba-find-backend/api');
define('FRONTEND_URL', 'http://localhost/nyumba-find');

define('JWT_SECRET', 'nyumba_find_secret_key_2026');
define('JWT_ALGORITHM', 'HS256');
define('JWT_EXPIRY', 7 * 24 * 60 * 60);

define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('UPLOAD_URL', API_URL . '/uploads/');
define('MAX_FILE_SIZE', 5 * 1024 * 1024);
define('ALLOWED_TYPES', ['image/jpeg', 'image/png', 'image/webp']);
define('ALLOWED_EXTENSIONS', ['jpg', 'jpeg', 'png', 'webp']);

define('ITEMS_PER_PAGE', 10);

define('ENVIRONMENT', 'development');
define('DEBUG', ENVIRONMENT === 'development');

define('LOG_DIR', __DIR__ . '/../logs/');

define('ALLOWED_ORIGINS', [
    'http://localhost',
    'http://localhost:3000',
    'http://localhost/nyumba-find'
]);

if (DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(E_ALL);
    ini_set('display_errors', 0);
}
?>
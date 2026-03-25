<?php

function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

function validatePassword($password) {
    return strlen($password) >= 4 && strlen($password) <= 20;
}

function validatePhone($phone) {
    $phone = preg_replace('/[^0-9]/', '', $phone);
    return strlen($phone) >= 10;
}

function validateFullName($name) {
    return strlen(trim($name)) >= 3;
}

function validateTitle($title) {
    $validTitles = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Prof.'];
    return in_array($title, $validTitles);
}

function validateUserType($type) {
    return $type === 'student' || $type === 'landlord';
}

function validatePhoneNumber($phone) {
    $phone = preg_replace('/[^0-9]/', '', $phone);
    return strlen($phone) >= 10;
}

function validateApartmentTitle($title) {
    return strlen(trim($title)) >= 5;
}

function validateLocation($location) {
    return strlen(trim($location)) >= 3;
}

function validatePrice($price) {
    return is_numeric($price) && $price > 0;
}

function validateRoomType($roomType) {
    $validTypes = ['Bedsitter', 'Studio', '1 Bedroom', '2 Bedroom', '3 Bedroom', '4 Bedroom'];
    return in_array($roomType, $validTypes);
}

function validateAmenity($amenity) {
    return strlen(trim($amenity)) >= 2 && strlen(trim($amenity)) <= 50;
}

function validateReviewText($text) {
    return strlen(trim($text)) >= 10 && strlen(trim($text)) <= 1000;
}

function validateRating($rating) {
    return is_numeric($rating) && intval($rating) >= 1 && intval($rating) <= 5;
}

function validateMessage($message) {
    return strlen(trim($message)) >= 1 && strlen(trim($message)) <= 5000;
}

function validateImageFile($file) {
    if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
        return false;
    }
    
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    return in_array($mime, $allowedMimes);
}

?>
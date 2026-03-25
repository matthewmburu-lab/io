<?php
function requireUserType($requiredType) {
    $user = getCurrentUser();
    
    if (!$user || $user['user_type'] !== $requiredType) {
        sendResponse('error', 'Forbidden', null, 403);
    }
    
    return $user;
}

function requireLandlord() {
    return requireUserType('landlord');
}

function requireStudent() {
    return requireUserType('student');
}

function isOwnApartment($conn, $apartmentId, $landlordId) {
    $query = "SELECT landlord_id FROM apartments WHERE id = ? LIMIT 1";
    $stmt = $conn->prepare($query);
    
    if (!$stmt) {
        return false;
    }
    
    $stmt->bind_param('i', $apartmentId);
    $stmt->execute();
    $result = $stmt->get_result();
    $apartment = $result->fetch_assoc();
    $stmt->close();
    
    return $apartment && $apartment['landlord_id'] == $landlordId;
}



?>
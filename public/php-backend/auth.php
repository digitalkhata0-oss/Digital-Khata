<?php
// auth.php
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents("php://input"), true);

if ($action == 'register') {
    $email = $data['email'];
    $password = password_hash($data['password'], PASSWORD_DEFAULT);
    $factoryName = $data['factoryName'];
    $proprietorName = $data['proprietorName'];
    $proprietorMobile = $data['proprietorMobile'];
    $factoryCode = $data['factoryCode'];
    $uid = uniqid('user_');

    try {
        $stmt = $conn->prepare("INSERT INTO users (uid, email, password, factoryName, proprietorName, proprietorMobile, factoryCode) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$uid, $email, $password, $factoryName, $proprietorName, $proprietorMobile, $factoryCode]);
        
        echo json_encode(["status" => "success", "message" => "Registration successful", "uid" => $uid]);
    } catch(PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
} 
elseif ($action == 'login') {
    $email = $data['email'];
    $password = $data['password'];

    try {
        $stmt = $conn->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            unset($user['password']); // Remove password from response
            echo json_encode(["status" => "success", "user" => $user]);
        } else {
            echo json_encode(["status" => "error", "message" => "Invalid credentials"]);
        }
    } catch(PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}
?>

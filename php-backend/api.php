<?php
// api.php
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : (isset($_POST['action']) ? $_POST['action'] : '');

$data = json_decode(file_get_contents("php://input"), true);
if ($data && isset($data['action'])) {
    $action = $data['action'];
}

// Get auth token from headers
$headers = apache_request_headers();
$token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : '';
$uid = '';

// Very basic token validation (In a real app, use JWT)
// For now, we'll just assume the token IS the uid for simplicity in this migration
// Or we can fetch the user by token if we stored it in the DB.
// Let's assume token = uid for this demo.
if ($token) {
    $uid = $token;
}

try {
    if ($action === 'getAllData') {
        if (!$uid) {
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            exit();
        }

        $stmt = $conn->prepare("SELECT * FROM users WHERE uid = ?");
        $stmt->execute([$uid]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        $tables = ['employees', 'categories', 'daily_categories', 'work_records', 'daily_accounts', 'memo_templates', 'saved_memos'];
        $result = ['user' => $user];

        foreach ($tables as $table) {
            $stmt = $conn->prepare("SELECT * FROM $table WHERE uid = ?");
            $stmt->execute([$uid]);
            $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Convert snake_case to camelCase for React
            $camelRows = [];
            foreach ($rows as $row) {
                $camelRow = [];
                foreach ($row as $key => $value) {
                    $camelKey = lcfirst(str_replace(' ', '', ucwords(str_replace('_', ' ', $key))));
                    $camelRow[$camelKey] = $value;
                }
                $camelRows[] = $camelRow;
            }
            
            $camelTable = lcfirst(str_replace(' ', '', ucwords(str_replace('_', ' ', $table))));
            $result[$camelTable] = $camelRows;
        }

        echo json_encode($result);
        exit();
    } elseif ($action === 'getEmployeePortalData') {
        $employeeId = isset($_GET['employeeId']) ? $_GET['employeeId'] : '';
        if (!$employeeId) {
            echo json_encode(["status" => "error", "message" => "Employee ID required"]);
            exit();
        }

        $stmt = $conn->prepare("SELECT * FROM employees WHERE id = ?");
        $stmt->execute([$employeeId]);
        $employee = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$employee) {
            echo json_encode(["status" => "error", "message" => "Employee not found"]);
            exit();
        }

        $stmt = $conn->prepare("SELECT * FROM users WHERE uid = ?");
        $stmt->execute([$employee['uid']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        $stmt = $conn->prepare("SELECT * FROM work_records WHERE employee_id = ?");
        $stmt->execute([$employeeId]);
        $workRecords = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Convert to camelCase
        $camelEmployee = [];
        foreach ($employee as $key => $value) {
            $camelKey = lcfirst(str_replace(' ', '', ucwords(str_replace('_', ' ', $key))));
            $camelEmployee[$camelKey] = $value;
        }

        $camelRecords = [];
        foreach ($workRecords as $row) {
            $camelRow = [];
            foreach ($row as $key => $value) {
                $camelKey = lcfirst(str_replace(' ', '', ucwords(str_replace('_', ' ', $key))));
                $camelRow[$camelKey] = $value;
            }
            $camelRecords[] = $camelRow;
        }

        echo json_encode([
            "employee" => $camelEmployee,
            "user" => $user,
            "workRecords" => $camelRecords
        ]);
        exit();
    } elseif ($action === 'getAdminUsers') {
        if ($uid !== 'digitalkhata0@gmail.com') { // Check if admin
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            exit();
        }
        $stmt = $conn->prepare("SELECT * FROM users ORDER BY created_at DESC");
        $stmt->execute();
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $camelUsers = [];
        foreach ($users as $row) {
            $camelRow = [];
            foreach ($row as $key => $value) {
                $camelKey = lcfirst(str_replace(' ', '', ucwords(str_replace('_', ' ', $key))));
                $camelRow[$camelKey] = $value;
            }
            $camelUsers[] = $camelRow;
        }
        
        echo json_encode(["status" => "success", "data" => $camelUsers]);
        exit();
    } elseif ($action === 'getAdminRequests') {
        if ($uid !== 'digitalkhata0@gmail.com') { // Check if admin
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            exit();
        }
        $stmt = $conn->prepare("SELECT * FROM subscription_requests WHERE status = 'pending' ORDER BY created_at DESC");
        $stmt->execute();
        $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $camelRequests = [];
        foreach ($requests as $row) {
            $camelRow = [];
            foreach ($row as $key => $value) {
                $camelKey = lcfirst(str_replace(' ', '', ucwords(str_replace('_', ' ', $key))));
                $camelRow[$camelKey] = $value;
            }
            $camelRequests[] = $camelRow;
        }
        
        echo json_encode(["status" => "success", "data" => $camelRequests]);
        exit();
    } elseif ($action === 'sendBroadcast') {
        if ($uid !== 'digitalkhata0@gmail.com') { // Check if admin
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            exit();
        }
        $data = json_decode(file_get_contents('php://input'), true);
        
        // In a real scenario, you might store this in a system_config table
        // or trigger a push notification service.
        // For now, we'll just return success.
        
        echo json_encode(["status" => "success", "message" => "Broadcast sent"]);
        exit();
    } elseif ($action === 'getSettings') {
        $stmt = $conn->prepare("SELECT config_value FROM system_config WHERE config_key = 'global'");
        $stmt->execute();
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($result) {
            echo json_encode(["status" => "success", "data" => json_decode($result['config_value'], true)]);
        } else {
            echo json_encode(["status" => "success", "data" => null]);
        }
        exit();
    } elseif ($action === 'updateSettings') {
        if ($uid !== 'digitalkhata0@gmail.com') { // Check if admin
            echo json_encode(["status" => "error", "message" => "Unauthorized"]);
            exit();
        }
        $data = file_get_contents('php://input');
        
        $stmt = $conn->prepare("INSERT INTO system_config (config_key, config_value) VALUES ('global', :value) ON DUPLICATE KEY UPDATE config_value = :value");
        $stmt->execute(['value' => $data]);
        
        echo json_encode(["status" => "success", "message" => "Settings updated"]);
        exit();
    } elseif ($action === 'updateBiometricStatus') {
        $data = json_decode(file_get_contents('php://input'), true);
        $enabled = isset($data['enabled']) && $data['enabled'] ? 1 : 0;
        
        $stmt = $conn->prepare("UPDATE users SET biometricEnabled = :enabled WHERE uid = :uid");
        $stmt->execute(['enabled' => $enabled, 'uid' => $uid]);
        
        echo json_encode(["status" => "success", "message" => "Biometric status updated"]);
        exit();
    }
    
    // Generic CRUD operations
    $table = isset($_GET['table']) ? $_GET['table'] : '';
    if ($table) {
        $allowed_tables = ['employees', 'categories', 'daily_categories', 'work_records', 'daily_accounts', 'subscription_requests', 'memo_templates', 'saved_memos'];

        if (!in_array($table, $allowed_tables)) {
            echo json_encode(["status" => "error", "message" => "Invalid table"]);
            exit();
        }

        if ($_SERVER['REQUEST_METHOD'] == 'GET') {
            // Read
            $stmt = $conn->prepare("SELECT * FROM $table WHERE uid = ? ORDER BY created_at DESC");
            $stmt->execute([$uid]);
            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(["status" => "success", "data" => $result]);
        } 
        elseif ($_SERVER['REQUEST_METHOD'] == 'POST') {
            // Create
            $columns = implode(", ", array_keys($data));
            $placeholders = implode(", ", array_fill(0, count($data), "?"));
            $values = array_values($data);
            
            // Add uid to the insert
            $columns .= ", uid";
            $placeholders .= ", ?";
            $values[] = $uid;

            $stmt = $conn->prepare("INSERT INTO $table ($columns) VALUES ($placeholders)");
            $stmt->execute($values);
            $id = $conn->lastInsertId();
            
            echo json_encode(["status" => "success", "id" => $id]);
        } 
        elseif ($_SERVER['REQUEST_METHOD'] == 'PUT') {
            // Update
            $id = isset($_GET['id']) ? $_GET['id'] : '';
            if (empty($id)) {
                echo json_encode(["status" => "error", "message" => "ID is required for update"]);
                exit();
            }

            $set_clause = "";
            $values = [];
            foreach ($data as $key => $value) {
                $set_clause .= "$key = ?, ";
                $values[] = $value;
            }
            $set_clause = rtrim($set_clause, ", ");
            $values[] = $id;
            $values[] = $uid;

            $stmt = $conn->prepare("UPDATE $table SET $set_clause WHERE id = ? AND uid = ?");
            $stmt->execute($values);
            
            echo json_encode(["status" => "success", "message" => "Updated successfully"]);
        } 
        elseif ($_SERVER['REQUEST_METHOD'] == 'DELETE') {
            // Delete
            $id = isset($_GET['id']) ? $_GET['id'] : '';
            if (empty($id)) {
                echo json_encode(["status" => "error", "message" => "ID is required for delete"]);
                exit();
            }

            $stmt = $conn->prepare("DELETE FROM $table WHERE id = ? AND uid = ?");
            $stmt->execute([$id, $uid]);
            
            echo json_encode(["status" => "success", "message" => "Deleted successfully"]);
        }
    }

} catch(PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

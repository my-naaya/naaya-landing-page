<?php
/**
 * API Endpoint pour les inscriptions Newsletter Naaya
 * Enregistre dans MySQL et synchronise avec Brevo
 */

// Configuration CORS pour permettre les appels depuis le frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Répondre aux requêtes preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Configuration de la base de données MySQL
$db_host = 'localhost';
$db_name = 'u407652108_naaya';  // À ajuster selon le nom de la base créée
$db_user = 'u407652108_naaya';  // À ajuster selon l'utilisateur créé
$db_pass = '';                   // À renseigner avec le mot de passe

// Configuration Brevo
$brevo_api_key = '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';
$brevo_list_id = 7;

// Fonction pour envoyer une réponse JSON
function sendResponse($success, $message, $data = null) {
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);
    exit();
}

// Vérifier que c'est une requête POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    sendResponse(false, 'Méthode non autorisée. Utilisez POST.');
}

// Récupérer les données JSON
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Validation des données
$email = isset($data['email']) ? trim($data['email']) : '';
$firstName = isset($data['firstName']) ? trim($data['firstName']) : '';

if (empty($email)) {
    http_response_code(400);
    sendResponse(false, 'L\'adresse email est requise.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    sendResponse(false, 'L\'adresse email n\'est pas valide.');
}

if (empty($firstName)) {
    http_response_code(400);
    sendResponse(false, 'Le prénom est requis.');
}

try {
    // Connexion à MySQL
    $pdo = new PDO(
        "mysql:host=$db_host;dbname=$db_name;charset=utf8mb4",
        $db_user,
        $db_pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Vérifier si l'email existe déjà
    $stmt = $pdo->prepare("SELECT id FROM newsletter_subscribers WHERE email = ?");
    $stmt->execute([$email]);
    
    if ($stmt->fetch()) {
        http_response_code(409);
        sendResponse(false, 'Cette adresse e-mail est déjà inscrite. Merci !');
    }

    // Insérer le nouvel abonné
    $stmt = $pdo->prepare("INSERT INTO newsletter_subscribers (email, first_name, created_at) VALUES (?, ?, NOW())");
    $stmt->execute([$email, $firstName]);
    $subscriberId = $pdo->lastInsertId();

    // Synchroniser avec Brevo
    $brevoSuccess = false;
    $brevoError = null;

    $brevoData = [
        'email' => $email,
        'attributes' => [
            'EMAIL' => $email,
            'PRENOM' => $firstName
        ],
        'listIds' => [$brevo_list_id],
        'updateEnabled' => true
    ];

    $ch = curl_init('https://api.brevo.com/v3/contacts');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($brevoData),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'api-key: ' . $brevo_api_key
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10
    ]);

    $brevoResponse = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode >= 200 && $httpCode < 300) {
        $brevoSuccess = true;
        // Mettre à jour le statut Brevo dans la base
        $stmt = $pdo->prepare("UPDATE newsletter_subscribers SET brevo_synced = 1, brevo_synced_at = NOW() WHERE id = ?");
        $stmt->execute([$subscriberId]);
    } else {
        $brevoError = $brevoResponse;
        // Enregistrer l'erreur Brevo
        $stmt = $pdo->prepare("UPDATE newsletter_subscribers SET brevo_synced = 0, brevo_error = ? WHERE id = ?");
        $stmt->execute([$brevoError, $subscriberId]);
    }

    // Succès !
    sendResponse(true, 'Inscription réussie ! Bienvenue ' . htmlspecialchars($firstName) . ' !', [
        'email' => $email,
        'firstName' => $firstName,
        'brevoSynced' => $brevoSuccess
    ]);

} catch (PDOException $e) {
    error_log("Erreur MySQL: " . $e->getMessage());
    http_response_code(500);
    sendResponse(false, 'Une erreur est survenue lors de l\'inscription. Veuillez réessayer.');
} catch (Exception $e) {
    error_log("Erreur: " . $e->getMessage());
    http_response_code(500);
    sendResponse(false, 'Une erreur est survenue. Veuillez réessayer.');
}

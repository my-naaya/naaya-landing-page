<?php
/**
 * API Endpoint pour les inscriptions Newsletter Naaya
 * Enregistre dans MySQL et synchronise avec Brevo
 */

// Configuration CORS : Restreindre aux domaines autorisés pour plus de sécurité
$allowed_origins = [
    'https://my-naaya.com',
    'https://www.my-naaya.com',
    'https://naaya-landing-page-v37b8.web.app',
    'https://naaya-landing-page-v37b8.firebaseapp.com',
    'http://localhost:3000',
    'http://localhost:5173'
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowed_origins)) {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Répondre aux requêtes preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Fonction simple pour charger le fichier .env
 */
function loadEnv($path)
{
    if (!file_exists($path))
        return false;
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0)
            continue;
        list($name, $value) = explode('=', $line, 2);
        $_ENV[trim($name)] = trim($value);
    }
    return true;
}

// Charger les variables d'environnement
loadEnv(__DIR__ . '/.env');

// Configuration de la base de données (via .env)
$db_host = $_ENV['DB_HOST'] ?? 'localhost';
$db_name = $_ENV['DB_NAME'] ?? '';
$db_user = $_ENV['DB_USER'] ?? '';
$db_pass = $_ENV['DB_PASS'] ?? '';

// Configuration Brevo (via .env)
$brevo_api_key = $_ENV['BREVO_API_KEY'] ?? '';
$brevo_list_id = $_ENV['BREVO_LIST_ID'] ?? 7;

// Fonction pour envoyer une réponse JSON
function sendResponse($success, $message, $data = null)
{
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

// Validation reCAPTCHA v3 (non bloquante pour éviter les faux positifs)
$recaptchaToken = isset($data['recaptchaToken']) ? $data['recaptchaToken'] : '';
$recaptchaSecret = $_ENV['RECAPTCHA_SECRET_KEY'] ?? '';
$recaptchaPassed = false;

if (!empty($recaptchaToken) && !empty($recaptchaSecret)) {
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => 'https://www.google.com/recaptcha/api/siteverify',
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query([
            'secret' => $recaptchaSecret,
            'response' => $recaptchaToken
        ]),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 5
    ]);
    $verifyResponse = curl_exec($ch);
    curl_close($ch);

    $responseData = json_decode($verifyResponse);

    if ($responseData && $responseData->success && $responseData->score >= 0.3) {
        $recaptchaPassed = true;
    } else {
        // On logue l'échec mais on ne bloque PAS l'inscription
        error_log("reCAPTCHA non validé pour $email - score: " . ($responseData->score ?? 'N/A'));
    }
} else {
    // Token ou secret manquant, on continue quand même
    error_log("reCAPTCHA ignoré: token ou secret manquant pour $email");
}


try {
    // Connexion à MySQL (Optionnel car Firestore est actif)
    $db_success = false;
    $subscriberId = null;

    try {
        if (!empty($db_name) && !empty($db_user)) {
            $pdo = new PDO(
                "mysql:host=$db_host;dbname=$db_name;charset=utf8mb4",
                $db_user,
                $db_pass,
                [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 2]
            );

            // Vérifier si l'email existe déjà (facultatif)
            $stmt = $pdo->prepare("SELECT id FROM newsletter_subscribers WHERE email = ?");
            $stmt->execute([$email]);
            $existing = $stmt->fetch();

            if (!$existing) {
                // Insérer le nouvel abonné
                $stmt = $pdo->prepare("INSERT INTO newsletter_subscribers (email, first_name, created_at) VALUES (?, ?, NOW())");
                $stmt->execute([$email, $firstName]);
                $subscriberId = $pdo->lastInsertId();
                $db_success = true;
            } else {
                $subscriberId = $existing['id'];
                $db_success = true;
            }
        }
    } catch (PDOException $e) {
        error_log("Erreur MySQL Naaya (non bloquante): " . $e->getMessage());
    }

    // Synchroniser avec Brevo (Toujours tenté !)
    $brevoSuccess = false;
    $brevoError = null;

    $brevoData = [
        'email' => $email,
        'firstName' => $firstName, // Pour les deux cas (attributs standard ou personnalisés)
        'attributes' => [
            'EMAIL' => $email,
            'PRENOM' => $firstName,
            'FIRSTNAME' => $firstName
        ],
        'listIds' => [(int) $brevo_list_id],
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
        // Mettre à jour le statut Brevo dans la base si elle est dispo
        if ($db_success && $subscriberId) {
            try {
                $stmt = $pdo->prepare("UPDATE newsletter_subscribers SET brevo_synced = 1, brevo_synced_at = NOW() WHERE id = ?");
                $stmt->execute([$subscriberId]);
            } catch (Exception $e) {
            }
        }
    } else {
        $brevoError = $brevoResponse;
        if ($db_success && $subscriberId) {
            try {
                $stmt = $pdo->prepare("UPDATE newsletter_subscribers SET brevo_synced = 0, brevo_error = ? WHERE id = ?");
                $stmt->execute([$brevoError, $subscriberId]);
            } catch (Exception $e) {
            }
        }
    }

    // Succès global (priorité au succès Brevo + Firebase déjà fait en amont)
    sendResponse(true, 'Inscription réussie ! Bienvenue ' . htmlspecialchars($firstName) . ' !', [
        'email' => $email,
        'firstName' => $firstName,
        'brevoSynced' => $brevoSuccess,
        'dbSynced' => $db_success
    ]);

} catch (Exception $e) {
    error_log("Erreur critique Newsletter: " . $e->getMessage());
    http_response_code(500);
    sendResponse(false, 'Une erreur est survenue lors de l\'inscription. Veuillez réessayer.');
}

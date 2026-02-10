<?php
/**
 * API Endpoint: Créer une session de paiement Stripe Checkout
 */

// Configuration CORS
$allowed_origins = [
    'https://my-naaya.com',
    'https://www.my-naaya.com',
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

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Charger les variables d'environnement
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

loadEnv(__DIR__ . '/.env');
$stripe_secret_key = $_ENV['STRIPE_SECRET_KEY'] ?? '';

// Récupérer les données JSON
$input = file_get_contents('php://input');
$data = json_decode($input, true);
$productSlug = $data['productSlug'] ?? '';

if (empty($productSlug)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Produit non spécifié.']);
    exit();
}

// Map des produits pour éviter la falsification des prix côté client
$products = [
    'boite-a-histoires-naaya-edition-decouverte' => [
        'name' => 'Boîte à Histoires naaya - Édition Découverte',
        'price' => 7900, // En centimes (79.00 €)
    ],
    'carte-conte-afrique' => [
        'name' => 'Carte Conte : L\'Afrique Enchantée',
        'price' => 1490, // En centimes (14.90 €)
    ],
    'housse-protection-voyage' => [
        'name' => 'Housse de Protection Voyage',
        'price' => 1990, // En centimes (19.90 €)
    ]
];

if (!isset($products[$productSlug])) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Produit introuvable.']);
    exit();
}

$selectedProduct = $products[$productSlug];

// Construction de la requête Stripe via cURL (pour éviter d'installer la lib Stripe)
$ch = curl_init('https://api.stripe.com/v1/checkout/sessions');
$postData = http_build_query([
    'payment_method_types' => ['card'],
    'line_items' => [
        [
            'price_data' => [
                'currency' => 'eur',
                'product_data' => [
                    'name' => $selectedProduct['name'],
                ],
                'unit_amount' => $selectedProduct['price'],
            ],
            'quantity' => 1,
        ]
    ],
    'mode' => 'payment',
    'success_url' => $origin . '/commande-reussie',
    'cancel_url' => $origin . '/produit/' . $productSlug,
]);

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $postData,
    CURLOPT_USERPWD => $stripe_secret_key . ':',
    CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded']
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$responseData = json_decode($response, true);

if ($httpCode === 200) {
    echo json_encode([
        'success' => true,
        'url' => $responseData['url']
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur Stripe: ' . ($responseData['error']['message'] ?? 'Erreur inconnue'),
        'details' => $responseData
    ]);
}

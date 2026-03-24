<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    // ✅ உங்கள் frontend URLs இங்கே add பண்ணுங்க
    'allowed_origins' => [
        'http://localhost:5173', // Vite React
        'http://localhost:3000', // CRA / Next.js
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // ✅ cookies / auth use பண்ணும்போது true வேணும்
    'supports_credentials' => true,

];
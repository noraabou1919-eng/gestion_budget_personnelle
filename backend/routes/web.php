<?php

use App\Http\Controllers\SpaController;
use Illuminate\Support\Facades\Route;

// L'application React est servie par Laravel (mode démonstration).
// Les adresses /api/... restent gérées par routes/api.php.
Route::get('/', SpaController::class);
Route::get('/{any}', SpaController::class)->where('any', '^(?!api).*$');

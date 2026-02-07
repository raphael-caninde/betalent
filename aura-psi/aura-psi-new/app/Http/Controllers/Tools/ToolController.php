<?php

declare(strict_types = 1);

namespace App\Http\Controllers\Tools;

use App\Http\Controllers\Controller;
use App\Services\Tools\ToolServiceInterface;
use Inertia\Inertia;

class ToolController extends Controller
{
    public function __construct(
        protected ToolServiceInterface $toolServiceInterface
    ) {

    }

    public function index()
    {
        return Inertia::render('Tools/Index', []);
    }

}

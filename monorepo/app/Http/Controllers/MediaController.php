<?php

namespace App\Http\Controllers;

use App\Models\Person;
use Illuminate\Http\Request;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use App\Models\Property;
use Illuminate\Support\Facades\Log;

class MediaController extends Controller
{
    public function destroy(Property $property, $mediaId)
    {
        try {
            $currentBroker = $this->currentBroker();

            if (!$currentBroker) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuário não autenticado'
                ], 401);
            }

            $media = $property->media()->where('id', $mediaId)->first();

            if (!$media) {
                return response()->json([
                    'success' => false,
                    'message' => 'Arquivo não encontrado'
                ], 404);
            }

            Log::info('Mídia deletada', [
                'media_id' => $media->id,
                'file_name' => $media->file_name,
                'collection' => $media->collection_name,
                'property_id' => $property->id,
                'user_id' => $currentBroker->id
            ]);

            $media->delete();

            return response()->json([
                'success' => true,
                'message' => 'Arquivo removido com sucesso'
            ]);

        } catch (\Exception $e) {
            Log::error('Erro ao deletar mídia', [
                'error' => $e->getMessage(),
                'property_id' => $property->id,
                'media_id' => $mediaId
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao remover arquivo: ' . $e->getMessage()
            ], 500);
        }
    }

    private function currentBroker(): ?Person
    {
        if (session('broker_logged_in') && session('broker_id')) {
            return Person::find(session('broker_id'));
        }
        return null;
    }
}

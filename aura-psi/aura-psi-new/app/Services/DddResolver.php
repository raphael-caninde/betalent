<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class DddResolver
{
    // ddds por UF (pode mover para config/ddd.php)
    private array $dddsPorUF = [
        'PR' => ['41','42','43','44','45','46'],
        'SP' => ['11','12','13','14','15','16','17','18','19'],
        'RJ' => ['21','22','24'],
        'MG' => ['31','32','33','34','35','37','38'],
        'RS' => ['51','53','54','55'],
        'SC' => ['47','48','49'],
        'BA' => ['71','73','74','75','77'],
        'PE' => ['81','87'],
        'CE' => ['85','88'],
        'GO' => ['61','62','64'],
        'AM' => ['92','97'],
        'PA' => ['91','93','94'],
        'ES' => ['27','28'],
        'DF' => ['61'],
        'MT' => ['65','66'],
        'MS' => ['67'],
        'MA' => ['98','99'],
        'PB' => ['83'], 'RN' => ['84'], 'AL' => ['82'],
        'PI' => ['86','89'], 'SE' => ['79'], 'RO' => ['69'],
        'AC' => ['68'], 'AP' => ['96'], 'RR' => ['95'], 'TO' => ['63'],
    ];

    public function resolve(string $uf, string $city): ?string
    {
        $UF = Str::upper(trim($uf));
        $CITY = $this->normalize($city);

        $cacheKey = "ddd:$UF:$CITY";
        return Cache::remember($cacheKey, now()->addDays(30), function () use ($UF, $CITY) {
            // 1) Tenta ViaCEP com logradouro genérico "Rua"
            try {
                $url = "https://viacep.com.br/ws/{$UF}/".rawurlencode($CITY)."/Rua/json/";
                $resp = Http::retry(2, 150)->timeout(6)->get($url);
                if ($resp->ok() && is_array($resp->json())) {
                    foreach ($resp->json() as $row) {
                        if (!empty($row['ddd'])) return (string) $row['ddd'];
                    }
                }
            } catch (\Throwable $e) {
                // logar se quiser: report($e);
            }

            // 2) Fallback: BrasilAPI
            $candidatos = $this->dddsPorUF[$UF] ?? [];
            foreach ($candidatos as $ddd) {
                try {
                    $r = Http::retry(2, 150)->timeout(6)
                        ->get("https://brasilapi.com.br/api/ddd/v1/{$ddd}");
                    if (!$r->ok()) continue;

                    $j = $r->json();
                    if (Str::upper($j['state'] ?? '') !== $UF) continue;

                    $cities = collect($j['cities'] ?? [])->map(fn($c) => $this->normalize($c));
                    if ($cities->contains($CITY)) return $ddd;
                } catch (\Throwable $e) {
                    // segue tentando
                }
            }

            return null;
        });
    }

    private function normalize(string $s): string
    {
        // ascii + lower + trim
        return Str::of($s)->squish()->lower()->ascii()->toString();
    }
}

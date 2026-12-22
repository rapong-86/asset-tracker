<?php

namespace App\Console\Commands;

use App\Models\Asset;
use Carbon\CarbonImmutable;
use Carbon\Exceptions\InvalidFormatException;
use Illuminate\Console\Command;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;

class ImportAssetsCommand extends Command
{
    protected $signature = 'assets:import
        {file : Path to the Excel workbook}
        {--truncate : Remove existing assets before importing}';

    protected $description = 'Import asset records from the Excel workbook';

    public function handle(): int
    {
        $file = (string) $this->argument('file');

        if (! is_file($file)) {
            $this->error("Workbook not found: {$file}");

            return self::FAILURE;
        }

        $spreadsheet = IOFactory::load($file);
        $sheet = $spreadsheet->getSheetByName('Sheet1') ?? $spreadsheet->getActiveSheet();
        $rows = $sheet->rangeToArray(
            'A5:M'.$sheet->getHighestRow(),
            null,
            true,
            false,
        );

        if ($this->option('truncate')) {
            Asset::query()->delete();
        }

        $imported = 0;

        foreach ($rows as $row) {
            $assetId = $this->text($row[0] ?? null);

            if ($assetId === null) {
                continue;
            }

            $employee = $this->text($row[11] ?? null);
            $description = $this->text($row[10] ?? null);
            $status = $this->deriveStatus($employee, $description);

            Asset::query()->updateOrCreate(
                ['asset_id' => $assetId],
                [
                    'asset_type' => $this->text($row[1] ?? null) ?? 'Uncategorized',
                    'name_en' => $this->text($row[2] ?? null) ?? $assetId,
                    'name_ar' => $this->text($row[3] ?? null),
                    'serial_number' => $this->text($row[4] ?? null),
                    'brand' => $this->text($row[5] ?? null),
                    'purchase_cost' => $this->cost($row[6] ?? null),
                    'purchase_date' => $this->date($row[7] ?? null),
                    'location' => $this->text($row[8] ?? null),
                    'warranty_end_date' => $this->date($row[9] ?? null),
                    'description' => $description,
                    'employee' => $employee,
                    'allocation_date' => $this->date($row[12] ?? null),
                    'status' => $status,
                ],
            );

            $imported++;
        }

        $this->info("Imported {$imported} asset records.");

        return self::SUCCESS;
    }

    private function text(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $text = trim((string) $value);

        return $text === '' ? null : $text;
    }

    private function cost(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_numeric($value)) {
            return number_format((float) $value, 2, '.', '');
        }

        $cost = preg_replace('/[^0-9.-]/', '', (string) $value);

        return $cost === '' ? null : number_format((float) $cost, 2, '.', '');
    }

    private function date(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_numeric($value)) {
            return CarbonImmutable::instance(Date::excelToDateTimeObject((float) $value))
                ->format('Y-m-d');
        }

        foreach (['!d-m-Y', '!d/m/Y', '!Y-m-d'] as $format) {
            try {
                $date = CarbonImmutable::createFromFormat($format, trim((string) $value));

                if ($date !== null) {
                    return $date->format('Y-m-d');
                }
            } catch (InvalidFormatException) {
                continue;
            }
        }

        return null;
    }

    private function deriveStatus(?string $employee, ?string $description): string
    {
        $description = strtolower($description ?? '');

        if (
            str_contains($description, 'damage')
            || str_contains($description, 'fault')
            || str_contains($description, 'repair')
            || str_contains($description, 'maintenance')
            || str_contains($description, 'broken')
        ) {
            return 'Maintenance';
        }

        if ($employee === null || str_contains(strtolower($employee), 'vacant')) {
            return 'Available';
        }

        return 'Assigned';
    }
}

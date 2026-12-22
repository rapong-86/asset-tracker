<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assets', function (Blueprint $table) {
            $table->id();
            $table->string('asset_id', 50)->unique();
            $table->string('asset_type', 100);
            $table->string('name_en');
            $table->text('name_ar')->nullable();
            $table->text('serial_number')->nullable();
            $table->string('brand', 100)->nullable();
            $table->decimal('purchase_cost', 12, 2)->nullable();
            $table->date('purchase_date')->nullable();
            $table->string('location', 100)->nullable();
            $table->date('warranty_end_date')->nullable();
            $table->text('description')->nullable();
            $table->text('employee')->nullable();
            $table->date('allocation_date')->nullable();
            $table->string('status', 20)->default('Available');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assets');
    }
};

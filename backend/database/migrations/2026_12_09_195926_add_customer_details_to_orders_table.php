<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('customer_name')->nullable();
            $table->string('customer_email')->nullable();
            $table->string('customer_phone', 30)->nullable();
            $table->text('shipping_address')->nullable();
        });

        // Database Chipshop menggunakan PostgreSQL.
        DB::statement("
            ALTER TABLE orders
            ALTER COLUMN status SET DEFAULT 'pending'
        ");
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['user_id']);

            $table->dropColumn([
                'user_id',
                'customer_name',
                'customer_email',
                'customer_phone',
                'shipping_address',
            ]);
        });

        DB::statement("
            ALTER TABLE orders
            ALTER COLUMN status SET DEFAULT 'completed'
        ");
    }
};
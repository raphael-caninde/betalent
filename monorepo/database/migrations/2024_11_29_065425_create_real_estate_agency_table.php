<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('real_estate_agencies', function (Blueprint $table) {

            $table->id();
            $table->unsignedBigInteger('enterprise_id');  
            $table->unsignedBigInteger('company_id');    
            $table->unsignedBigInteger('captur_id');    
            $table->unsignedBigInteger( 'property_id');   
            $table->unsignedBigInteger('created_by'); 
            $table->string('status')->index();   
            $table->timestamps(); 
            $table->softDeletes(); 
         
        
            $table->foreign('enterprise_id')->references('id')->on('enterprises')->onDelete('cascade');
            $table->foreign('company_id')->references('id')->on('companies')->onDelete('cascade');
            $table->foreign('captur_id')->references('id')->on('capturs')->onDelete('cascade');
            $table->foreign('property_id')->references('id')->on('properties')->onDelete('cascade');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('real_estate_agencies');
    }
};

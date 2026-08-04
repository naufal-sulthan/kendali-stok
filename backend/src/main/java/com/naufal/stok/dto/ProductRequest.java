package com.naufal.stok.dto;

import jakarta.validation.constraints.*;

/** Body untuk POST/PUT produk. Sengaja tidak memuat `stock`: stok hanya berubah lewat transaksi. */
public record ProductRequest(

    @NotBlank(message = "SKU wajib diisi")
    @Size(max = 32, message = "SKU maksimal 32 karakter")
    @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "SKU hanya boleh huruf, angka, dan tanda hubung")
    String sku,

    @NotBlank(message = "Nama produk wajib diisi")
    @Size(max = 120, message = "Nama maksimal 120 karakter")
    String name,

    @Size(max = 60, message = "Kategori maksimal 60 karakter")
    String category,

    @NotNull(message = "Stok minimum wajib diisi")
    @Min(value = 0, message = "Stok minimum tidak boleh negatif")
    Integer minStock
) {}

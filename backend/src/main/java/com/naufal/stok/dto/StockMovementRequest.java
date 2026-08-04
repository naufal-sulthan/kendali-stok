package com.naufal.stok.dto;

import com.naufal.stok.entity.MovementType;
import jakarta.validation.constraints.*;

public record StockMovementRequest(

    @NotNull(message = "Jenis transaksi wajib dipilih")
    MovementType type,

    @NotNull(message = "Jumlah wajib diisi")
    @Min(value = 1, message = "Jumlah minimal 1")
    Integer quantity,

    @Size(max = 160, message = "Catatan maksimal 160 karakter")
    String note
) {}

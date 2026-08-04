package com.naufal.stok.dto;

import com.naufal.stok.entity.Product;
import java.time.Instant;

public record ProductResponse(
    Long id,
    String sku,
    String name,
    String category,
    Integer stock,
    Integer minStock,
    boolean lowStock,
    Instant updatedAt
) {
    public static ProductResponse from(Product p) {
        return new ProductResponse(
            p.getId(),
            p.getSku(),
            p.getName(),
            p.getCategory(),
            p.getStock(),
            p.getMinStock(),
            p.getStock() <= p.getMinStock(),
            p.getUpdatedAt()
        );
    }
}

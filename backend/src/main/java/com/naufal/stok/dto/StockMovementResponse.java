package com.naufal.stok.dto;

import com.naufal.stok.entity.MovementType;
import com.naufal.stok.entity.StockMovement;
import java.time.Instant;

public record StockMovementResponse(
    Long id,
    MovementType type,
    Integer quantity,
    Integer balanceAfter,
    String note,
    Instant createdAt
) {
    public static StockMovementResponse from(StockMovement m) {
        return new StockMovementResponse(
            m.getId(), m.getType(), m.getQuantity(), m.getBalanceAfter(), m.getNote(), m.getCreatedAt()
        );
    }
}

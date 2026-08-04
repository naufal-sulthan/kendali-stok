package com.naufal.stok.controller;

import com.naufal.stok.dto.*;
import com.naufal.stok.service.StockMovementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products/{productId}/movements")
public class StockMovementController {

    private final StockMovementService movementService;

    public StockMovementController(StockMovementService movementService) {
        this.movementService = movementService;
    }

    /** GET /api/products/{productId}/movements */
    @GetMapping
    public PageResponse<StockMovementResponse> history(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return movementService.history(productId, page, size);
    }

    /** POST /api/products/{productId}/movements */
    @PostMapping
    public ResponseEntity<StockMovementResponse> record(
            @PathVariable Long productId,
            @Valid @RequestBody StockMovementRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(movementService.record(productId, request));
    }
}

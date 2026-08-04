package com.naufal.stok.service;

import com.naufal.stok.dto.*;
import com.naufal.stok.entity.MovementType;
import com.naufal.stok.entity.Product;
import com.naufal.stok.entity.StockMovement;
import com.naufal.stok.exception.BusinessRuleException;
import com.naufal.stok.repository.StockMovementRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StockMovementService {

    private final StockMovementRepository movementRepository;
    private final ProductService productService;

    public StockMovementService(StockMovementRepository movementRepository, ProductService productService) {
        this.movementRepository = movementRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public PageResponse<StockMovementResponse> history(Long productId, int page, int size) {
        productService.getOrThrow(productId); // pastikan produknya ada, biar 404-nya benar
        var pageable = PageRequest.of(page, Math.min(size, 100));
        var result = movementRepository.findByProductIdOrderByIdDesc(productId, pageable);
        return PageResponse.of(result, StockMovementResponse::from);
    }

    /**
     * Mencatat barang masuk/keluar dan memperbarui stok produk dalam satu transaksi.
     * Kalau salah satu gagal, keduanya dibatalkan — stok tidak boleh melenceng dari riwayat.
     */
    @Transactional
    public StockMovementResponse record(Long productId, StockMovementRequest req) {
        Product product = productService.getOrThrow(productId);

        int current = product.getStock();
        int delta = req.type() == MovementType.IN ? req.quantity() : -req.quantity();
        int balanceAfter = current + delta;

        if (balanceAfter < 0) {
            throw new BusinessRuleException(
                "Stok tidak mencukupi. Tersedia " + current + ", diminta " + req.quantity() + ".");
        }

        product.setStock(balanceAfter);

        StockMovement movement = new StockMovement();
        movement.setProduct(product);
        movement.setType(req.type());
        movement.setQuantity(req.quantity());
        movement.setBalanceAfter(balanceAfter);
        movement.setNote(req.note() == null || req.note().isBlank() ? null : req.note().trim());

        return StockMovementResponse.from(movementRepository.save(movement));
    }
}

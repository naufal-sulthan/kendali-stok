package com.naufal.stok.service;

import com.naufal.stok.dto.*;
import com.naufal.stok.entity.Product;
import com.naufal.stok.exception.BusinessRuleException;
import com.naufal.stok.exception.ResourceNotFoundException;
import com.naufal.stok.repository.ProductRepository;
import com.naufal.stok.repository.StockMovementRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final StockMovementRepository movementRepository;

    // Constructor injection: dependensi jadi eksplisit dan gampang di-mock saat testing.
    public ProductService(ProductRepository productRepository,
                          StockMovementRepository movementRepository) {
        this.productRepository = productRepository;
        this.movementRepository = movementRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> search(String q, int page, int size) {
        var pageable = PageRequest.of(page, Math.min(size, 100), Sort.by("name").ascending());
        String keyword = (q == null) ? "" : q.trim();
        Page<Product> result = productRepository.search(keyword, pageable);
        return PageResponse.of(result, ProductResponse::from);
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        return ProductResponse.from(getOrThrow(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        if (productRepository.existsBySkuIgnoreCase(req.sku())) {
            throw new BusinessRuleException("SKU " + req.sku() + " sudah dipakai produk lain");
        }

        Product product = new Product();
        product.setSku(req.sku().trim());
        product.setName(req.name().trim());
        product.setCategory(normalizeCategory(req.category()));
        product.setMinStock(req.minStock());
        product.setStock(0); // stok awal selalu nol, diisi lewat transaksi barang masuk

        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product product = getOrThrow(id);

        if (productRepository.existsBySkuIgnoreCaseAndIdNot(req.sku(), id)) {
            throw new BusinessRuleException("SKU " + req.sku() + " sudah dipakai produk lain");
        }

        product.setSku(req.sku().trim());
        product.setName(req.name().trim());
        product.setCategory(normalizeCategory(req.category()));
        product.setMinStock(req.minStock());

        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = getOrThrow(id);

        if (product.getStock() > 0) {
            throw new BusinessRuleException(
                "Produk masih punya stok " + product.getStock() + ". Keluarkan stok dulu sebelum menghapus.");
        }

        movementRepository.deleteByProductId(id);
        productRepository.delete(product);
    }

    Product getOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produk dengan id " + id + " tidak ditemukan"));
    }

    private String normalizeCategory(String category) {
        return (category == null || category.isBlank()) ? null : category.trim();
    }
}

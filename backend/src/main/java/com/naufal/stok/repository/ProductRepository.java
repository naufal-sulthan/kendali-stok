package com.naufal.stok.repository;

import com.naufal.stok.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsBySkuIgnoreCase(String sku);

    boolean existsBySkuIgnoreCaseAndIdNot(String sku, Long id);

    /**
     * Pencarian pada nama atau SKU, sudah paginated.
     * Parameter q dijamin non-null oleh service (string kosong = tanpa filter),
     * sehingga tidak ada perbandingan NULL di dalam JPQL.
     */
    @Query("""
        SELECT p FROM Product p
        WHERE :q = ''
           OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(p.sku)  LIKE LOWER(CONCAT('%', :q, '%'))
        """)
    Page<Product> search(@Param("q") String q, Pageable pageable);
}

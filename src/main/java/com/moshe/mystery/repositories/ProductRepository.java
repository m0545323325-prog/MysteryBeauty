package com.moshe.mystery.repositories;

import com.moshe.mystery.models.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategory(String category);
    boolean existsByCategoryIgnoreCaseAndNameIgnoreCase(String category, String name);
}

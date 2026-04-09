package com.moshe.mystery.controllers;

import com.moshe.mystery.models.Category;
import com.moshe.mystery.models.Product;
import com.moshe.mystery.services.MysteryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/mystery")
@CrossOrigin(origins = "*") // מאפשר ל-HTML לגשת ל-Java בלי חסימות
public class MysteryController {

    private final MysteryService mysteryService;

    public MysteryController(MysteryService mysteryService) {
        this.mysteryService = mysteryService;
    }

    @GetMapping("/categories")
    public List<Category> getCategories() {
        return mysteryService.getAllCategories();
    }

    @PostMapping("/categories")
    public Category addCategory(@RequestBody Category category) {
        return mysteryService.addCategory(category);
    }

    // שליפת כל המוצרים (בשביל הקטלוג)
    @GetMapping("/products")
    public List<Product> getAll() {
        return mysteryService.getAllProducts();
    }

    @PostMapping("/products")
    public Product addProduct(@RequestBody Product product) {
        return mysteryService.addProduct(product);
    }
    
    // נקודת קצה חדשה המקבלת קובץ להעלאה מהגלריה
    @PostMapping("/products/upload")
    public ResponseEntity<?> uploadProduct(
            @RequestParam("name") String name,
            @RequestParam("category") String category,
            @RequestParam("image") MultipartFile imageFile,
            @RequestParam(value = "force", defaultValue = "false") boolean force) {
        try {
            Product product = mysteryService.addProductWithImage(name, category, imageFile, force);
            return ResponseEntity.ok(product);
        } catch (IllegalArgumentException e) {
            if ("DUPLICATE_PRODUCT".equals(e.getMessage())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body("DUPLICATE_PRODUCT");
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("שגיאה כללית בהעלאה");
        }
    }

    // ההגרלה הגדולה!
    @GetMapping("/draw/{category}")
    public Product draw(@PathVariable String category) {
        return mysteryService.getRandomProductByCategory(category);
    }
}
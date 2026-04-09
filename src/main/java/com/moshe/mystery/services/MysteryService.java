package com.moshe.mystery.services;

import com.moshe.mystery.models.Category;
import com.moshe.mystery.models.Product;
import com.moshe.mystery.repositories.CategoryRepository;
import com.moshe.mystery.repositories.ProductRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class MysteryService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    // הנתיב לשמירת תמונות שהועלו - בתוך התיקייה הסטטית של Spring Boot
    private final String UPLOAD_DIR = "src/main/resources/static/images/uploads/";

    @PostConstruct
    public void initData() {
        // יצירת תיקיית ההעלאות אם היא לא קיימת
        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
        } catch (IOException e) {
            e.printStackTrace();
        }

        // Initialize Categories if DB is empty
        if (categoryRepository.count() == 0) {
            categoryRepository.save(new Category("Eyebrow Gel", "ג'ל גבות", "fa-eye"));
            categoryRepository.save(new Category("Liquid Blush", "סומק נוזלי", "fa-grin-beam"));
            categoryRepository.save(new Category("Concealer", "קונסילר", "fa-magic"));
            categoryRepository.save(new Category("Mascara", "מסקרה", "fa-eye-slash"));
            categoryRepository.save(new Category("Liquid Bronzer", "ברונזר נוזלי", "fa-sun"));
        }

        // Initialize Products if DB is empty
        if (productRepository.count() == 0) {
            // --- 1. ג'ל גבות (מתוך תיקיית eyebrows) ---
            productRepository.save(new Product("ג'ל גבות שקוף Titan Hold", "Eyebrow Gel", "/images/eyebrows/anastasia.jpeg"));
            productRepository.save(new Product("ג'ל גבות עמיד למים 1", "Eyebrow Gel", "/images/eyebrows/careLine.jpeg"));
            productRepository.save(new Product("ג'ל גבות עמיד למים 2", "Eyebrow Gel", "/images/eyebrows/essence.jpeg"));

            // --- 2. סומק נוזלי (מתוך תיקיית liquidBlush) ---
            productRepository.save(new Product("סומק נוזלי ורוד עתיק", "Liquid Blush", "/images/liquidBlush/beautyCare.jpeg"));
            productRepository.save(new Product("סומק אפרסק מנצנץ 1", "Liquid Blush", "/images/liquidBlush/FIXX.jpeg"));
            productRepository.save(new Product("סומק אפרסק מנצנץ 2", "Liquid Blush", "/images/liquidBlush/flormar.jpeg"));
            productRepository.save(new Product("סומק אפרסק מנצנץ 3", "Liquid Blush", "/images/liquidBlush/iceTint.jpeg"));
            productRepository.save(new Product("סומק אפרסק מנצנץ 4", "Liquid Blush", "/images/liquidBlush/sacarajpeg"));
            productRepository.save(new Product("סומק אפרסק מנצנץ 5", "Liquid Blush", "/images/liquidBlush/sheGlam.jpeg"));

            // --- 3. קונסילר (מתוך תיקיית concealer) ---
            productRepository.save(new Product("קונסילר כיסוי מלא", "Concealer", "/images/concealer/fitMe.jpeg"));
            productRepository.save(new Product("קונסילר מאיר עיניים 1", "Concealer", "/images/concealer/flormar.jpeg"));
            productRepository.save(new Product("קונסילר מאיר עיניים 2", "Concealer", "/images/concealer/KIKO.jpeg"));
            productRepository.save(new Product("קונסילר מאיר עיניים 3", "Concealer", "/images/concealer/maybelline.jpeg"));
            productRepository.save(new Product("קונסילר מאיר עיניים 4", "Concealer", "/images/concealer/SEPHORA.jpeg"));
            productRepository.save(new Product("קונסילר מאיר עיניים 5", "Concealer", "/images/concealer/tarte.jpeg"));
            productRepository.save(new Product("קונסילר מאיר עיניים 6", "Concealer", "/images/concealer/tooFace.jpeg"));

            // --- 4. מסקרה (מתוך תיקיית mascara) ---
            productRepository.save(new Product("מסקרה דרמה ווליום 1", "Mascara", "/images/mascara/essence.jpeg"));
            productRepository.save(new Product("מסקרה דרמה ווליום 2", "Mascara", "/images/mascara/getBig.jpeg"));
            productRepository.save(new Product("מסקרה דרמה ווליום 3", "Mascara", "/images/mascara/highSky.jpeg"));
            productRepository.save(new Product("מסקרה דרמה ווליום 4", "Mascara", "/images/mascara/telescopic.jpeg"));

            // --- 5. ברונזר נוזלי (מתוך תיקיית liquidBronzer) ---
            productRepository.save(new Product("ברונזר שימר שוקולד 1", "Liquid Bronzer", "/images/liquidBronzer/contourStick.jpeg"));
            productRepository.save(new Product("ברונזר שימר שוקולד 2", "Liquid Bronzer", "/images/liquidBronzer/KIKO.jpeg"));
        }
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category addCategory(Category category) {
        if (category.getIcon() == null || category.getIcon().isEmpty()) {
            category.setIcon("fa-star");
        }
        return categoryRepository.save(category);
    }

    public Product addProduct(Product product) {
        return productRepository.save(product);
    }

    public Product addProductWithImage(String name, String category, MultipartFile file, boolean force) {
        // Validation: אם כבר קיים מוצר באותו שם ובאותה קטגוריה ואין אישור כפוי
        if (!force) {
            boolean exists = productRepository.existsByCategoryIgnoreCaseAndNameIgnoreCase(category, name);
            if (exists) {
                throw new IllegalArgumentException("DUPLICATE_PRODUCT");
            }
        }

        String imageUrl = "";
        try {
            // מוודא שהתיקייה קיימת (למקרה שנמחק)
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // ייצור שם ייחודי לקובץ כדי למנוע דריסה
            String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);

            // שמירת הקובץ
            Files.copy(file.getInputStream(), filePath);

            // הנתיב שיוחזר ללקוח עבור התצוגה (יחסי לתיקיית static)
            imageUrl = "/images/uploads/" + fileName;

        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to store image file.", e);
        }

        // יצירת והוספת המוצר למערכת
        Product product = new Product(name, category, imageUrl);
        return productRepository.save(product);
    }

    // הגרלה מקטגוריה (רק מוצרים עם תמונה)
    public Product getRandomProductByCategory(String category) {
        List<Product> productsInCategory = productRepository.findByCategory(category);
        
        List<Product> filtered = productsInCategory.stream()
                .filter(p -> p.getImageUrl() != null && !p.getImageUrl().isEmpty())
                .collect(Collectors.toList());

        if (filtered.isEmpty()) return null;

        return filtered.get(new Random().nextInt(filtered.size()));
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }
}
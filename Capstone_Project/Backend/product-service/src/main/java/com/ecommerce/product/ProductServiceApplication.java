package com.ecommerce.product;

import com.ecommerce.product.entity.Category;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.entity.ProductImage;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class ProductServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProductServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedCatalog(CategoryRepository categories, ProductRepository products) {
        return args -> {
            if (categories.count() == 0) {
                categories.save(category("Electronics", "Wireless audio, smart devices, and work tech"));
                categories.save(category("Bags", "Durable packs and everyday carry"));
                categories.save(category("Home", "Ceramic tableware and home essentials"));
                categories.save(category("Lighting", "Warm architectural lamps for desk and living"));
            }
            if (products.count() == 0) {
                products.save(product(
                        "Studio Wireless Headphones",
                        "Active noise-cancelling over-ear headphones with 35h battery and aluminum yoke.",
                        "Electronics", 149.99, 18, 4.8, 12,
                        List.of(
                                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=720",
                                "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=720"
                        )));
                products.save(product(
                        "Everyday Commuter Backpack",
                        "Water-resistant ballistic nylon backpack with padded 16-inch laptop compartment.",
                        "Bags", 64.99, 25, 4.6, 8,
                        List.of(
                                "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=720",
                                "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=720"
                        )));
                products.save(product(
                        "Artisan Ceramic Coffee Set",
                        "Hand-glazed stoneware pour-over carafe, cup, and matching saucer set.",
                        "Home", 38.50, 32, 4.9, 19,
                        List.of(
                                "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=720",
                                "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=720"
                        )));
                products.save(product(
                        "Architectural Desk Lamp",
                        "Adjustable matte-navy LED task lamp with warm 3000K dimmable illumination.",
                        "Lighting", 72.00, 12, 4.7, 6,
                        List.of(
                                "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=720",
                                "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=720"
                        )));
                products.save(product(
                        "Heavyweight Canvas Tote",
                        "Structured 18oz organic cotton tote with interior zip pocket and leather straps.",
                        "Bags", 34.00, 40, 4.5, 5,
                        List.of(
                                "https://images.unsplash.com/photo-1544816155-12df9643f363?w=720"
                        )));
                products.save(product(
                        "Compact Bluetooth Speaker",
                        "Anodized aluminum portable speaker with 360-degree room-filling acoustic driver.",
                        "Electronics", 89.00, 15, 4.7, 9,
                        List.of(
                                "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=720"
                        )));
                products.save(product(
                        "Mechanical Wireless Keyboard",
                        "Low-profile tactile mechanical keyboard with multi-device Bluetooth 5.1 pairing.",
                        "Electronics", 119.00, 14, 4.8, 14,
                        List.of(
                                "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=720"
                        )));
                products.save(product(
                        "Glass Ambient Table Lantern",
                        "Cordless frosted-glass ambient light with USB-C fast charging and 3 brightness tiers.",
                        "Lighting", 54.00, 4, 4.4, 3,
                        List.of(
                                "https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=720"
                        )));
            }
        };
    }

    private static Category category(String name, String description) {
        Category c = new Category();
        c.setName(name);
        c.setDescription(description);
        c.setActive(true);
        return c;
    }

    private static Product product(String name, String description, String category,
                                   double price, int stock, double rating, int reviewCount,
                                   List<String> imageUrls) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setCategory(category);
        product.setPrice(price);
        product.setStock(stock);
        product.setAverageRating(rating);
        product.setReviewCount(reviewCount);
        product.setImageUrl(imageUrls.get(0));
        product.setActive(true);
        product.setStatus(stock > 0 ? "ACTIVE" : "OUT_OF_STOCK");
        for (int i = 0; i < imageUrls.size(); i++) {
            product.getImages().add(new ProductImage(product, imageUrls.get(i), i, i == 0));
        }
        return product;
    }
}

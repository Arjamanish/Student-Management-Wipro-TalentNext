package com.ecommerce.inventory;

import com.ecommerce.inventory.entity.InventoryItem;
import com.ecommerce.inventory.repository.InventoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class InventoryServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(InventoryServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedInventory(InventoryRepository inventory) {
        return args -> {
            if (inventory.count() == 0) {
                inventory.save(new InventoryItem(1L, "Studio Wireless Headphones", 18));
                inventory.save(new InventoryItem(2L, "Everyday Commuter Backpack", 25));
                inventory.save(new InventoryItem(3L, "Artisan Ceramic Coffee Set", 32));
                inventory.save(new InventoryItem(4L, "Architectural Desk Lamp", 12));
                inventory.save(new InventoryItem(5L, "Heavyweight Canvas Tote", 40));
                inventory.save(new InventoryItem(6L, "Compact Bluetooth Speaker", 15));
                inventory.save(new InventoryItem(7L, "Mechanical Wireless Keyboard", 14));
                inventory.save(new InventoryItem(8L, "Glass Ambient Table Lantern", 4));
            }
        };
    }
}

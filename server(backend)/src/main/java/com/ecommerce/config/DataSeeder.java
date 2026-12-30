package com.ecommerce.config;

import com.ecommerce.model.Product;
import com.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Configuration
public class DataSeeder {

    @Autowired
    private ProductRepository productRepository;

    @Bean
    public CommandLineRunner loadData() {
        return args -> {
            if (productRepository.count() == 0) {
                System.out.println("Database is empty. Loading products from dummyjson into new table...");
                RestTemplate restTemplate = new RestTemplate();
                try {
                    Map<String, Object> response = restTemplate.getForObject("https://dummyjson.com/products", Map.class);
                    if (response != null && response.containsKey("products")) {
                        List<Map<String, Object>> productsMap = (List<Map<String, Object>>) response.get("products");
                        for (Map<String, Object> item : productsMap) {
                            Product product = new Product();
                            product.setTitle((String) item.get("title"));
                            
                            // Handling category
                            String categoryName = (String) item.get("category");
                            if (categoryName != null && !categoryName.isEmpty()) {
                                product.setCategory(categoryName);
                            }

                            // Handling price
                            Object priceObj = item.get("price");
                            if (priceObj instanceof Integer) {
                                product.setPrice(((Integer) priceObj).doubleValue());
                            } else if (priceObj instanceof Double) {
                                product.setPrice((Double) priceObj);
                            }
                            
                            // Handling rating
                            Object ratingObj = item.get("rating");
                            if (ratingObj instanceof Integer) {
                                product.setRating(((Integer) ratingObj).doubleValue());
                            } else if (ratingObj instanceof Double) {
                                product.setRating((Double) ratingObj);
                            }
                            
                            product.setDescription((String) item.get("description"));
                            product.setThumbnail((String) item.get("thumbnail"));
                            
                            productRepository.save(product);
                        }
                        System.out.println("Successfully loaded " + productsMap.size() + " products.");
                    }
                } catch (Exception e) {
                    System.err.println("Failed to seed data: " + e.getMessage());
                }
            }
        };
    }
}

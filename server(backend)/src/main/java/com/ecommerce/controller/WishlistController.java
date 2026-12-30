package com.ecommerce.controller;

import com.ecommerce.model.Product;
import com.ecommerce.model.User;
import com.ecommerce.model.WishlistItem;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.repository.WishlistItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistItemRepository wishlistItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getWishlistItems(@PathVariable Long userId) {
        List<WishlistItem> items = wishlistItemRepository.findByUserId(userId);
        return ResponseEntity.ok(items);
    }

    @PostMapping("/{userId}/add/{productId}")
    public ResponseEntity<?> addToWishlist(@PathVariable Long userId, @PathVariable Long productId) {
        Optional<User> userOpt = userRepository.findById(userId);
        Optional<Product> productOpt = productRepository.findById(productId);

        if (userOpt.isPresent() && productOpt.isPresent()) {
            Optional<WishlistItem> existingItem = wishlistItemRepository.findByUserIdAndProductId(userId, productId);
            
            if (existingItem.isPresent()) {
                return ResponseEntity.ok(existingItem.get()); // Already in wishlist
            }
            
            WishlistItem wishlistItem = new WishlistItem();
            wishlistItem.setUser(userOpt.get());
            wishlistItem.setProduct(productOpt.get());
            wishlistItem.setProductName(productOpt.get().getTitle());
            
            return ResponseEntity.ok(wishlistItemRepository.save(wishlistItem));
        }
        return ResponseEntity.badRequest().body("User or Product not found");
    }

    @DeleteMapping("/{userId}/remove/{productId}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable Long userId, @PathVariable Long productId) {
        Optional<WishlistItem> existingItem = wishlistItemRepository.findByUserIdAndProductId(userId, productId);
        if (existingItem.isPresent()) {
            wishlistItemRepository.delete(existingItem.get());
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}

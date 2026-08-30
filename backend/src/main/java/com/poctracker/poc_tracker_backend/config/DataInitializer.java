package com.poctracker.poc_tracker_backend.config;

import com.poctracker.poc_tracker_backend.entity.Role;
import com.poctracker.poc_tracker_backend.entity.User;
import com.poctracker.poc_tracker_backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() == 0) {
                User admin = new User();
                admin.setName("Admin User");
                admin.setEmail("admin@test.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                
                // Role enum'ında ADMIN veya ROLE_ADMIN hangisi tanımlıysa ona göre seçebilirsin:
                admin.setRole(Role.ADMIN); 

                userRepository.save(admin);
                System.out.println(">>> Varsayılan test kullanıcısı oluşturuldu: admin@test.com / admin123");
            }
        };
    }
}
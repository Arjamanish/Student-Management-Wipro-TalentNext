package com.ecommerce.auth;

import com.ecommerce.auth.entity.Role;
import com.ecommerce.auth.entity.User;
import com.ecommerce.auth.repository.RoleRepository;
import com.ecommerce.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

@SpringBootApplication
public class AuthServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDefaultUsers(UserRepository users, RoleRepository roles, PasswordEncoder encoder) {
        return args -> {
            Role adminRole = roles.findByName("ADMIN").orElseGet(() -> roles.save(new Role("ADMIN")));
            Role customerRole = roles.findByName("CUSTOMER").orElseGet(() -> roles.save(new Role("CUSTOMER")));

            seedUser(users, encoder, "Store Admin", "admin@goodgoods.local", "Admin@1234", adminRole,
                    "+1-555-0100", "100 Commerce Way, Suite 500");
            seedUser(users, encoder, "Demo Customer", "customer@goodgoods.local", "Customer@1234", customerRole,
                    "+1-555-0199", "221B Market Street, Suite 4B");
        };
    }

    private static void seedUser(UserRepository users, PasswordEncoder encoder,
                                 String name, String email, String rawPassword, Role role,
                                 String phone, String address) {
        if (users.findByEmail(email).isPresent()) {
            return;
        }
        User user = new User();
        user.setUsername(name);
        user.setEmail(email);
        user.setPassword(encoder.encode(rawPassword));
        user.setRole(role.getName());
        user.setRoles(Set.of(role));
        user.setPhone(phone);
        user.setAddress(address);
        user.setActive(true);
        users.save(user);
    }
}

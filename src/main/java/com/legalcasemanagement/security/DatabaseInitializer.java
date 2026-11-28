package com.legalcasemanagement.security;

import com.legalcasemanagement.entity.User;
import com.legalcasemanagement.entity.User.Role;
import com.legalcasemanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create default admin account if not exists
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@legalcase.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            admin.setEnabled(true);
            userRepository.save(admin);
            System.out.println("Default admin account created: username=admin, password=admin123");
        }

        // Create default staff account if not exists
        if (userRepository.findByUsername("staff").isEmpty()) {
            User staff = new User();
            staff.setUsername("staff");
            staff.setEmail("staff@legalcase.com");
            staff.setPassword(passwordEncoder.encode("staff123"));
            staff.setRole(Role.STAFF);
            staff.setEnabled(true);
            userRepository.save(staff);
            System.out.println("Default staff account created: username=staff, password=staff123");
        }

        // Create default advocate account if not exists
        if (userRepository.findByUsername("advocate").isEmpty()) {
            User advocate = new User();
            advocate.setUsername("advocate");
            advocate.setEmail("advocate@legalcase.com");
            advocate.setPassword(passwordEncoder.encode("advocate123"));
            advocate.setRole(Role.ADVOCATE);
            advocate.setEnabled(true);
            userRepository.save(advocate);
            System.out.println("Default advocate account created: username=advocate, password=advocate123");
        }
    }
}
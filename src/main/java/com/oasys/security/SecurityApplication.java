package com.oasys.security;

import com.oasys.security.user.Role;
import com.oasys.security.user.User;
import com.oasys.security.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.StringUtils;

@SpringBootApplication
@EnableJpaAuditing(auditorAwareRef = "auditorAware")
public class SecurityApplication {

	public static void main(String[] args) {
		SpringApplication.run(SecurityApplication.class, args);
	}

	@Bean
	CommandLineRunner createSuperAdmin(
			UserRepository userRepository,
			PasswordEncoder passwordEncoder,
			@Value("${app.seed.superadmin-password:}") String superadminPassword) {
		return args -> {
			if (!StringUtils.hasText(superadminPassword)) {
				return;
			}
			if (userRepository.findByEmail("superadmin@guavagpt.local").isEmpty()) {
				User admin = User.builder()
						.firstname("Super")
						.lastname("Admin")
						.email("superadmin@guavagpt.local")
						.password(passwordEncoder.encode(superadminPassword))
						.role(Role.ADMIN)
						.status("ACTIVE")
						.build();
				userRepository.save(admin);
			}
		};
	}
}

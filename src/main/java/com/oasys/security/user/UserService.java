package com.oasys.security.user;

import com.oasys.security.token.Token;
import com.oasys.security.token.TokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.Principal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final TokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository repository;

    public void changePassword(ChangePasswordRequest request, Principal connectedUser) {

        var user = (User) ((UsernamePasswordAuthenticationToken) connectedUser).getPrincipal();

         if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalStateException("Wrong password");
        }
        // check if the two new passwords are the same
        if (!request.getNewPassword().equals(request.getConfirmationPassword())) {
            throw new IllegalStateException("Password are not the same");
        }

        // update the password
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));

        // save the new password
        repository.save(user);
    }


    public long getTodaySessionCount() {
        LocalDate today = LocalDate.now();
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();
        return tokenRepository.countTokensCreatedToday(start, end);
    }

    public long getTotalUsers() {
        return repository.count();
    }


    public Page<UserSummaryDto> findAll(int page, int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<UserSummaryDto> usersPage = repository.findAllUserSummaries(pageable);
        return usersPage;
    }


    public UserSummaryDto getUserById(Integer id) {
        return repository.findUserSummaryById(id)
                .orElseThrow(() -> new IllegalStateException("User not found with id: " + id));
    }

    public UserSummaryDto updateUser(Integer id, User updatedUser) {
        User existingUser = repository.findById(id)
                .orElseThrow(() -> new IllegalStateException("User not found with id: " + id));

        existingUser.setFirstname(updatedUser.getFirstname());
        existingUser.setLastname(updatedUser.getLastname());
        existingUser.setEmail(updatedUser.getEmail());
        existingUser.setRole(updatedUser.getRole());
        existingUser.setStatus(updatedUser.getStatus());

        if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(updatedUser.getPassword()));
        }

        User savedUser = repository.save(existingUser);

        return new UserSummaryDto(
                savedUser.getId(),
                savedUser.getFirstname(),
                savedUser.getLastname(),
                savedUser.getEmail(),
                savedUser.getStatus(),
                savedUser.getRole()
        );
    }

    public void deleteUser(Integer id) {
        if (!repository.existsById(id)) {
            throw new IllegalStateException("User with id " + id + " does not exist");
        }
        List<Token> tokens = tokenRepository.findAllValidTokenByUser(id);
        tokenRepository.deleteAll(tokens);

         repository.deleteById(id);
    }

}

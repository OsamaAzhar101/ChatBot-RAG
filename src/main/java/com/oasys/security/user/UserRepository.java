  package com.oasys.security.user;

  import java.util.List;
  import java.util.Optional;

  import org.springframework.data.domain.Page;
  import org.springframework.data.domain.Pageable;
  import org.springframework.data.jpa.repository.JpaRepository;
  import org.springframework.data.jpa.repository.Query;

  public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByEmail(String email);

    @Query("SELECT new com.oasys.security.user.UserSummaryDto(u.id, u.firstname, u.lastname, u.email,u.status, u.role) " +
            "FROM User u")
    Page<UserSummaryDto> findAllUserSummaries(Pageable pageable);

    @Query("SELECT new com.oasys.security.user.UserSummaryDto(u.id, u.firstname, u.lastname, u.email, u.status, u.role) FROM User u WHERE u.id = :id")
    Optional<UserSummaryDto> findUserSummaryById(Integer id);


  }

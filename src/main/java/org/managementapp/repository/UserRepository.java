package org.managementapp.repository;

import org.managementapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByPhone(String phone);
    Optional<User> findByEmail(String email);

    // All users (admins + residents) belonging to one society — used by the
    // Admin Members page to list only members of the logged-in admin's society.
    List<User> findBySociety_Id(Long societyId);
}
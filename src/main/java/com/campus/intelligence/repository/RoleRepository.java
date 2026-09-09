package com.campus.intelligence.repository;

import com.campus.intelligence.entity.Role;
import com.campus.intelligence.entity.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(RoleName name);
}

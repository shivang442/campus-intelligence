package com.campus.intelligence.repository;

import com.campus.intelligence.entity.SlaConfiguration;
import com.campus.intelligence.entity.Priority;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SlaConfigurationRepository extends JpaRepository<SlaConfiguration, Long> {
    Optional<SlaConfiguration> findByPriority(Priority priority);
}

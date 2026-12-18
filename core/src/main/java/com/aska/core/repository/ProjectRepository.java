package com.aska.core.repository;

import com.aska.core.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.aska.core.enums.Marketplace;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    @Query("""
            select p from Project p
            where p.user.email = :email
              and (:marketplace is null or p.marketplace = :marketplace)
            """)
    Page<Project> findProjects(@Param("email") String email, @Param("marketplace") Marketplace marketplace, Pageable pageable);

    Optional<Project> findByProjectIdAndUserEmail(Long projectId, String email);

    boolean existsByUserEmailAndMarketplaceUrl(String email, String marketplaceUrl);

}

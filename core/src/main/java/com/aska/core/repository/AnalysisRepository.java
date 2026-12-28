package com.aska.core.repository;

import com.aska.core.model.Analysis;
import com.aska.core.enums.AnalysisStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;


import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Optional;

@Repository
public interface AnalysisRepository extends JpaRepository<Analysis, Long> {

    Optional<Analysis> findByAnalysisIdAndProjectUserEmail(Long analysisId, String email);

    boolean existsByProjectProjectIdAndStatusIn(Long projectId, Collection<AnalysisStatus> statuses);

    @Query("""
        select a from Analysis a
        where a.project.projectId = :projectId
          and a.project.user.email = :email
          and (:status is null or a.status = :status)
        """)
    Page<Analysis> findHistory(@Param("projectId") Long projectId, @Param("email") String email,
                            @Param("status") AnalysisStatus status, Pageable pageable);

    long countByProjectUserEmailAndStatusNotAndCreatedAtGreaterThanEqual(String email, AnalysisStatus status, LocalDateTime date);

    @Query("SELECT MAX(a.number) FROM Analysis a WHERE a.project.projectId = :projectId")
    Optional<Integer> findMaxNumberByProjectProjectId(@Param("projectId") Long projectId);

    long countByStatus(AnalysisStatus status);
}

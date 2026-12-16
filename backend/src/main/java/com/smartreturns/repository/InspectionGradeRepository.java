package com.smartreturns.repository;

import com.smartreturns.entity.InspectionGrade;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InspectionGradeRepository extends JpaRepository<InspectionGrade, Long> {

    @Query("select g from InspectionGrade g where g.returnRequest.id = :returnId")
    Optional<InspectionGrade> findByReturnId(@Param("returnId") Long returnId);

    @Query("select g from InspectionGrade g order by g.gradedAt desc")
    List<InspectionGrade> listNewestFirst();
}

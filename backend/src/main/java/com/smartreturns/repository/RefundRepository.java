package com.smartreturns.repository;

import com.smartreturns.entity.Refund;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RefundRepository extends JpaRepository<Refund, Long> {

    @Query("select f from Refund f where f.returnRequest.id = :returnId")
    Optional<Refund> findByReturnId(@Param("returnId") Long returnId);
}

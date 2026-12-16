package com.smartreturns.repository;

import com.smartreturns.entity.ReturnStatusHistory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReturnStatusHistoryRepository extends JpaRepository<ReturnStatusHistory, Long> {

    @Query("select h from ReturnStatusHistory h where h.returnRequest.id = :returnId order by h.changedAt asc, h.id asc")
    List<ReturnStatusHistory> listForReturn(@Param("returnId") Long returnId);
}

package com.smartreturns.repository;

import com.smartreturns.entity.ReturnRequest;
import com.smartreturns.enums.ReturnStatus;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {

    @Query("select r from ReturnRequest r where r.customer.id = :customerId order by r.requestDate desc")
    List<ReturnRequest> listForCustomer(@Param("customerId") Long customerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReturnRequest r where r.id = :returnId")
    Optional<ReturnRequest> findByIdForUpdate(@Param("returnId") Long returnId);

    @Query("select count(r) from ReturnRequest r where r.orderItem.id = :itemId and r.status not in :closed")
    long countOpenForItem(@Param("itemId") Long itemId, @Param("closed") Collection<ReturnStatus> closed);

    @Query("select r from ReturnRequest r where r.status = :status "
            + "and not exists (select g.id from InspectionGrade g where g.returnRequest = r) "
            + "order by r.requestDate asc")
    List<ReturnRequest> findUngradedByStatus(@Param("status") ReturnStatus status);

    @Query("select r from ReturnRequest r where r.status = :status "
            + "or (r.inSupportQueue = true and r.status <> :refunded) order by r.requestDate desc")
    List<ReturnRequest> findSupportQueue(
            @Param("status") ReturnStatus status,
            @Param("refunded") ReturnStatus refunded);
}

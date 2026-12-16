package com.smartreturns.repository;

import com.smartreturns.entity.CustomerOrder;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    @Query("select o from CustomerOrder o where o.customer.id = :customerId order by o.orderDate desc")
    List<CustomerOrder> listForCustomer(@Param("customerId") Long customerId);
}

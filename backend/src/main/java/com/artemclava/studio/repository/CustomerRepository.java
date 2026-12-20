package com.artemclava.studio.repository;

import com.artemclava.studio.model.Customer;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, String> {
    Optional<Customer> findFirstByEmailIgnoreCase(String email);
    Optional<Customer> findFirstByPhone(String phone);
}

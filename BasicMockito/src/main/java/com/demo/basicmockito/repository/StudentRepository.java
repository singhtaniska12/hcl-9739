package com.demo.basicmockito.repository;

import com.demo.basicmockito.entity.Student;

import java.util.Optional;

public interface StudentRepository {
    Student save(Student student);
       Optional<Student> findByEmail(String email);
       boolean deletebyId(Long id);
}

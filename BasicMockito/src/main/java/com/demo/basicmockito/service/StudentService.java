package com.demo.basicmockito.service;
import com.demo.basicmockito.entity.Student;
import com.demo.basicmockito.repository.StudentRepository;

import java.util.Optional;

public class StudentService {

    private StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student save(Student student) {
        return studentRepository.save(student);
    }

    public Optional<Student> findByEmail(String email) {
        return studentRepository.findByEmail(email);
    }

    public boolean deleteById(Long id) {
        return studentRepository.deletebyId(id);
    }
}
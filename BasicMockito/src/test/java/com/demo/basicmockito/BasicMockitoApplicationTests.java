
package com.demo.basicmockito;

import com.demo.basicmockito.entity.Student;
import com.demo.basicmockito.repository.StudentRepository;
import com.demo.basicmockito.service.StudentService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.boot.test.context.SpringBootTest;

import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {

    @Mock
    StudentRepository studentRepository;

    @InjectMocks
    StudentService studentService;

    @Test
    void contextLoads() {
    }

    // Test Add Student
    @Test
    public void testAddEmp() {

        Student student = new Student();

        student.setId(101);
        student.setName("Rahul");
        student.setEmail("rahul@gmail.com");
        student.setAge(24);

        when(studentRepository.save(student)).thenReturn(student);

        Student result = studentService.save(student);

        assertNotNull(result);
        assertEquals("Rahul", result.getName());

        verify(studentRepository, times(1)).save(student);
    }

    // Test Find Student By Email
    @Test
    public void testFindByEmail() {

        Student student = new Student();

        student.setId(101);
        student.setName("Rahul");
        student.setEmail("rahul@gmail.com");
        student.setAge(24);

        when(studentRepository.findByEmail("rahul@gmail.com"))
                .thenReturn(Optional.of(student));

        Optional<Student> result =
                studentService.findByEmail("rahul@gmail.com");

        assertTrue(result.isPresent());
        assertEquals("Rahul", result.get().getName());
        assertEquals("rahul@gmail.com", result.get().getEmail());

        verify(studentRepository, times(1))
                .findByEmail("rahul@gmail.com");
    }

    // Test Delete Student By ID
    @Test
    public void testDeleteById() {

        Long id = 101L;

        when(studentRepository.deletebyId(id)).thenReturn(true);

        boolean result = studentService.deleteById(id);

        assertTrue(result);

        verify(studentRepository, times(1))
                .deletebyId(id);
    }

    // Test Student Not Found
    @Test
    public void testFindByEmailNotFound() {

        when(studentRepository.findByEmail("abc@gmail.com"))
                .thenReturn(Optional.empty());

        Optional<Student> result =
                studentService.findByEmail("abc@gmail.com");

        assertFalse(result.isPresent());

        verify(studentRepository, times(1))
                .findByEmail("abc@gmail.com");
    }
}

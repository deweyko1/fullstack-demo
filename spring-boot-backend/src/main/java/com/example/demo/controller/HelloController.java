package com.example.demo.controller;

import com.example.demo.entity.Greeting;
import com.example.demo.repository.GreetingRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HelloController {

    private final GreetingRepository repository;

    public HelloController(GreetingRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/hello")
    public Map<String, String> hello() {
        return Map.of("message", "Hello from Spring Boot!");
    }

    @GetMapping("/greetings")
    public List<Greeting> getGreetings() {
        return repository.findAllByOrderByIdDesc();
    }

    @PostMapping("/greetings")
    public Greeting createGreeting(@RequestBody Greeting greeting) {
        return repository.save(greeting);
    }
}

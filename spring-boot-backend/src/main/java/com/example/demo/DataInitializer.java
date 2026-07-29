package com.example.demo;

import com.example.demo.entity.Greeting;
import com.example.demo.repository.GreetingRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final GreetingRepository repository;

    public DataInitializer(GreetingRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() == 0) {
            repository.save(new Greeting("World", "Hello from Spring Boot!"));
            repository.save(new Greeting("Nuxt", "Hello from the database!"));
            repository.save(new Greeting("User", "Welcome to the fullstack app!"));
        }
    }
}

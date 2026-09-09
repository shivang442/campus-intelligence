package com.campus.intelligence;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CampusIntelligenceApplication {
    public static void main(String[] args) {
        SpringApplication.run(CampusIntelligenceApplication.class, args);
    }
}

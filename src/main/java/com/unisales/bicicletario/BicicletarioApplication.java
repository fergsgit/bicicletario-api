package com.unisales.bicicletario;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BicicletarioApplication {
    public static void main(String[] args) {
        SpringApplication.run(BicicletarioApplication.class, args);
    }
}
package com.moshe.mystery;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class MysteryBeautyApplication {

    public static void main(String[] args) {
        SpringApplication.run(MysteryBeautyApplication.class, args);
    }

    @Bean
    public CommandLineRunner reportStatus() {
        return args -> {
            System.out.println("\n====================================================");
            System.out.println("   ✨ MYSTERY BEAUTY ENGINE IS ONLINE! ✨");
            System.out.println("====================================================");
            System.out.println("🔗 כניסה לאתר הראשי של הרולטה:");
            System.out.println("http://localhost:8080/index.html");
            System.out.println("====================================================\n");
        };
    }
}
package com.moshe.mystery.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // מאפשר לשרת להציג קבצים שהועלו באופן מיידי (בלי צורך להפעיל מחדש)
        Path uploadDir = Paths.get("src/main/resources/static/images/uploads");
        String uploadPath = uploadDir.toAbsolutePath().toUri().toString();
        
        registry.addResourceHandler("/images/uploads/**")
                .addResourceLocations(uploadPath);
    }
}
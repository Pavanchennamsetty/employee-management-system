
package com.pavan.employee_management.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        String uploadPath = Paths.get("uploads", "employees")
                .toAbsolutePath()
                .toUri()
                .toString();

        registry.addResourceHandler("/uploads/employees/**")
                .addResourceLocations(uploadPath);
    }
    @Override
public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/uploads/employees/**")
            .allowedOrigins("http://localhost:5173")
            .allowedMethods("GET");
}
}

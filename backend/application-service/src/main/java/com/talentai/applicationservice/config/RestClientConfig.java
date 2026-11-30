package com.talentai.applicationservice.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

@Configuration
public class RestClientConfig {


    @Bean
    @Qualifier("fileRestClient")
    public RestClient fileRestClient() {
        return RestClient.builder()
                .baseUrl("http://localhost:8084")
                .build();
    }

    @Bean
    @Qualifier("offerRestClient")
    public RestClient offerRestClient() {
        return RestClient.builder()
                .baseUrl("http://localhost:8082")
                .build();
    }

    @Bean
    @Qualifier("mlRestTemplate")
    public RestTemplate mlRestTemplate() {
        return new RestTemplateBuilder()
                .rootUri("http://localhost:8001")
                .build();
    }
}
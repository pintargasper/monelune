package com.gasperpintar.monelune.auth.controller;

import com.gasperpintar.monelune.auth.security.generator.RsaKeyInitializer;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class JwksController {

    private final RsaKeyInitializer keyInitializer;

    public JwksController(RsaKeyInitializer keyInitializer) {
        this.keyInitializer = keyInitializer;
    }

    @GetMapping("/.well-known/jwks.json")
    public Map<String, Object> jwks() {
        return keyInitializer.getPublicJwkSet();
    }
}

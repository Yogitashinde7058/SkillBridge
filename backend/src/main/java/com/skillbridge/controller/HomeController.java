package com.skillbridge.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping(value = "/", produces = "text/html")
    public String home() {
        return """
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>SkillBridge API</title>
        <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            background: #0f172a;
            color: white;
            font-family: Arial, sans-serif;
            padding: 20px;
        }
        .card {
            width: 100%;
            max-width: 650px;
            padding: 45px;
            background: #1e293b;
            border: 1px solid #334155;
            border-radius: 24px;
            text-align: center;
        }
        h1 { font-size: 42px; color: #818cf8; }
        p { color: #cbd5e1; line-height: 1.8; }
        .status { color: #4ade80; font-weight: bold; }
        a {
            display: inline-block;
            padding: 14px 22px;
            margin: 8px;
            border-radius: 10px;
            background: #4f46e5;
            color: white;
            text-decoration: none;
        }
        </style>
        </head>
        <body>
        <div class="card">
            <h1>SkillBridge API</h1>
            <p>Smart Career &amp; Skill Exchange Platform</p>
            <p class="status">Backend Server Online</p>
            <hr>
            <p>Java 21 | Spring Boot | PostgreSQL</p>
            <p>REST API | JWT | WebSocket</p>
            <p>Developed by <strong>Yogita Shinde</strong></p>
            <a href="https://skillbridge-frontend-iwqg.onrender.com">
                Open Application
            </a>
            <a href="/actuator/health">Health Check</a>
        </div>
        </body>
        </html>
        """;
    }
}
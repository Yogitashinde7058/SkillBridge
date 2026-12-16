package com.skillbridge.controller;

import com.skillbridge.entity.Skill;
import com.skillbridge.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService service;

    public SkillController(SkillService service) {
        this.service = service;
    }

    @GetMapping
    public List<Skill> getSkills() {
        return service.getAllSkills();
    }

    @GetMapping("/my")
    public List<Skill> getMySkills(Principal principal) {
        return service.getMySkills(principal.getName());
    }

    @PostMapping
    public Skill createSkill(
        @Valid @RequestBody Skill skill,
        Principal principal
    ) {
        return service.createSkill(skill, principal.getName());
    }

    @PutMapping("/{id}")
    public Skill updateSkill(
        @PathVariable Long id,
        @Valid @RequestBody Skill skill,
        Principal principal
    ) {
        return service.updateSkill(id, skill, principal.getName());
    }

    @DeleteMapping("/{id}")
    public void deleteSkill(
        @PathVariable Long id,
        Principal principal
    ) {
        service.deleteSkill(id, principal.getName());
    }
}
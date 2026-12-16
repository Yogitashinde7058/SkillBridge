package com.skillbridge.service;

import com.skillbridge.entity.Skill;
import com.skillbridge.entity.User;
import com.skillbridge.repository.SkillRepository;
import com.skillbridge.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class SkillService {

    private final SkillRepository repository;
    private final UserRepository userRepository;

    public SkillService(
        SkillRepository repository,
        UserRepository userRepository
    ) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }

    private Skill findSkill(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Skill not found"
            ));
    }

    private void validate(Skill skill) {
        if (skill.getCredits() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credits must be greater than zero"
            );
        }
    }

    public List<Skill> getAllSkills() {
        return repository.findAll();
    }

    public List<Skill> getMySkills(String email) {
        Long userId = findUser(email).getId();

        return repository.findAll().stream()
            .filter(skill -> userId.equals(skill.getOwnerId()))
            .toList();
    }

    public Skill createSkill(Skill skill, String email) {
        User user = findUser(email);
        validate(skill);

        Skill newSkill = new Skill();
        newSkill.setTitle(skill.getTitle());
        newSkill.setCategory(skill.getCategory());
        newSkill.setDescription(skill.getDescription());
        newSkill.setCredits(skill.getCredits());
        newSkill.setOwnerId(user.getId());
        newSkill.setMentor(user.getName());

        return repository.save(newSkill);
    }

    public Skill updateSkill(Long id, Skill data, String email) {
        User user = findUser(email);
        Skill skill = findSkill(id);

        if (!user.getId().equals(skill.getOwnerId())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Not your skill"
            );
        }

        validate(data);

        skill.setTitle(data.getTitle());
        skill.setCategory(data.getCategory());
        skill.setDescription(data.getDescription());
        skill.setCredits(data.getCredits());

        return repository.save(skill);
    }

    public void deleteSkill(Long id, String email) {
        User user = findUser(email);
        Skill skill = findSkill(id);

        if (!user.getId().equals(skill.getOwnerId())
            && !"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Not your skill"
            );
        }

        repository.delete(skill);
    }
}
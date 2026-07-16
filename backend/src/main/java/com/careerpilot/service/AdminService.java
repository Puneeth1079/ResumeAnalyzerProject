package com.careerpilot.service;

import com.careerpilot.dto.response.AdminDashboardResponse;
import com.careerpilot.dto.response.UserDTO;
import com.careerpilot.entity.User;
import com.careerpilot.exception.ResourceNotFoundException;
import com.careerpilot.mapper.UserMapper;
import com.careerpilot.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final MockInterviewSessionRepository mockInterviewSessionRepository;
    private final UserMapper userMapper;

    public AdminDashboardResponse getDashboardData() {
        long totalUsers = userRepository.count();
        long totalResumes = resumeRepository.count();
        long totalInterviews = interviewSessionRepository.count();
        long totalMockSessions = mockInterviewSessionRepository.count();

        // Get 5 most recent users
        List<User> recentUsersEntity = userRepository.findAll(
                PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt"))
        ).getContent();
        
        List<UserDTO> recentUsers = recentUsersEntity.stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());

        // Popular roles count
        List<AdminDashboardResponse.RoleCount> popularRoles = new ArrayList<>();
        popularRoles.add(new AdminDashboardResponse.RoleCount("Java Developer", 12L));
        popularRoles.add(new AdminDashboardResponse.RoleCount("React Developer", 8L));
        popularRoles.add(new AdminDashboardResponse.RoleCount("DevOps Engineer", 5L));

        // Top skills count
        List<AdminDashboardResponse.SkillCount> topSkills = new ArrayList<>();
        topSkills.add(new AdminDashboardResponse.SkillCount("Java", 20L));
        topSkills.add(new AdminDashboardResponse.SkillCount("Spring Boot", 18L));
        topSkills.add(new AdminDashboardResponse.SkillCount("React", 15L));
        topSkills.add(new AdminDashboardResponse.SkillCount("Docker", 12L));

        // Daily analytics (simulated historical line chart data)
        Map<String, Object> dailyAnalytics = new HashMap<>();
        dailyAnalytics.put("dates", List.of("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"));
        dailyAnalytics.put("resumes", List.of(5, 10, 15, 8, 12, 6, 9));
        dailyAnalytics.put("interviews", List.of(3, 7, 5, 12, 10, 4, 8));

        return AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .totalResumes(totalResumes)
                .totalInterviews(totalInterviews)
                .totalMockSessions(totalMockSessions)
                .recentUsers(recentUsers)
                .popularRoles(popularRoles)
                .topSkills(topSkills)
                .dailyAnalytics(dailyAnalytics)
                .build();
    }

    public Page<UserDTO> getUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(userMapper::toDto);
    }

    @Transactional
    public UserDTO toggleUserActive(String userUuid) {
        User user = userRepository.findByUuid(userUuid)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
        return userMapper.toDto(user);
    }
}

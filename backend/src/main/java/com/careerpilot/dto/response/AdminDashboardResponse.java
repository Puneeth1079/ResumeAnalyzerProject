package com.careerpilot.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardResponse {
    private Long totalUsers;
    private Long totalResumes;
    private Long totalInterviews;
    private Long totalMockSessions;
    private List<UserDTO> recentUsers;
    private List<RoleCount> popularRoles;
    private List<SkillCount> topSkills;
    private Map<String, Object> dailyAnalytics;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoleCount {
        private String role;
        private Long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillCount {
        private String skill;
        private Long count;
    }
}

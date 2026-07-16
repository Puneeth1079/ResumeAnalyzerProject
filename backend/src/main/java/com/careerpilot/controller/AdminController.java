package com.careerpilot.controller;

import com.careerpilot.dto.response.AdminDashboardResponse;
import com.careerpilot.dto.response.UserDTO;
import com.careerpilot.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        AdminDashboardResponse data = adminService.getDashboardData();
        return ResponseEntity.ok(data);
    }

    @GetMapping("/users")
    public ResponseEntity<Page<UserDTO>> getUsers(
            @PageableDefault(size = 20) Pageable pageable) {
        Page<UserDTO> users = adminService.getUsers(pageable);
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{userId}/toggle-active")
    public ResponseEntity<UserDTO> toggleUserActive(@PathVariable String userId) {
        UserDTO updated = adminService.toggleUserActive(userId);
        return ResponseEntity.ok(updated);
    }
}

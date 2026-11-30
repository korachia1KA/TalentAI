// UserManagementService.java
package com.talentai.identity.service;

import com.talentai.identity.dto.UserDTO;
import com.talentai.identity.dto.UserFilterDTO;
import com.talentai.identity.dto.UserListResponse;
import com.talentai.identity.dto.UserUpdateRequest;
import com.talentai.identity.entity.Utilisateur;

import java.util.UUID;

public interface UserManagementService {
    
    // Recherche et filtrage
    UserListResponse getUsers(UserFilterDTO filter);
    
    UserDTO getUserById(UUID id);
    
    UserDTO getUserByEmail(String email);
    
    // CRUD
    UserDTO updateUser(UUID id, UserUpdateRequest request);
    
    void deleteUser(UUID id);
    
    void activateUser(UUID id);
    
    void deactivateUser(UUID id);
    
    UserDTO changeUserRole(UUID id, String role);
    
    // Statistiques
    long getTotalUsers();
    
    long getActiveUsers();
    
    long getUsersByRole(String role);
}